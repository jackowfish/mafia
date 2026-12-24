"""Check a finished loop: seam, loudness, peaks, speech band, takes and stretch. Draw its spectrogram."""

import json
import sys
from collections import Counter, defaultdict

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from render import OUT, SR
from scipy import signal


def db(x):
    return 20 * np.log10(np.maximum(x, 1e-9))


def check(title):
    info = json.loads((OUT / f"{title}.json").read_text())
    frames, guard = info["frames"], info["guard"]
    wav, _ = sf.read(OUT / f"{title}.wav", always_2d=True)
    decoded, rate = sf.read(OUT / f"{title}.mp3", always_2d=True)
    # Find the loop inside the decoded MP3, because each decoder adds its own delay.
    part = wav[:SR * 2].mean(1)
    seen = signal.correlate(decoded[:SR * 3].mean(1), part, "valid")
    offset = int(np.argmax(seen))
    x = decoded[offset:offset + frames]
    out = dict(rate=rate, seconds=round(frames / SR, 3), mp3_offset=offset, guard=guard, whole=len(x) == frames)
    meter = pyln.Meter(SR)
    out["LUFS"] = round(meter.integrated_loudness(x), 2)
    out["dBTP"] = round(float(db(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max())), 2)
    if info["once"]:
        out["edges_dB"] = [round(float(db(np.abs(e).max())), 1) for e in (x[:SR // 50], x[-SR // 50:])]
    else:
        # A click is a kink that its neighbors do not have. Compare the join with 10 ms on each side.
        around = np.vstack([x[-441:], x[:441]])
        kink = np.abs(np.diff(around, 3, axis=0)).max(1)
        out["join_kink_over_neighbors"] = round(float(kink[438:441].max() / np.delete(kink, range(438, 441)).max()), 2)
        # The guards must continue the loop, because a player can start early or late by a decoder delay.
        before = decoded[offset - SR // 10:offset] - x[-SR // 10:]
        after = decoded[offset + frames:offset + frames + SR // 10] - x[:SR // 10]
        out["guard_error_dB"] = [round(float(db(np.abs(e).max())), 1) for e in (before, after)]
        out["seam_level_jump_dB"] = round(float(db(np.sqrt((x[-SR // 4:] ** 2).mean()))
                                                - db(np.sqrt((x[:SR // 4] ** 2).mean()))), 1)
    freq, power = signal.welch(x.mean(1), SR, nperseg=8192)
    edges = [40, 80, 160, 320, 640, 1000, 2000, 4000, 8000, 16000]
    total = power.sum()
    out["band_share_dB"] = {f"{a}-{b}": round(float(10 * np.log10(power[(freq >= a) & (freq < b)].sum() / total)), 1)
                            for a, b in zip(edges, edges[1:])}
    mid = x.mean(1)
    out["side_minus_mid_dB"] = round(float(db((x[:, 0] - mid).std()) - db(mid.std())), 1)
    out["mono_loss_dB"] = round(float(db(mid.std()) - db(np.sqrt((x**2).mean()))), 1)
    at = 0
    sixteenth = SR * 15 / info["tempo"]
    out["sections_LUFS"] = {}
    for name, size in info["sections"]:
        piece = x[round(at * sixteenth):round((at + size) * sixteenth)]
        out["sections_LUFS"][name] = round(meter.integrated_loudness(piece), 1)
        at += size
    bar = round(16 * sixteenth)
    bars = [meter.integrated_loudness(x[i:i + bar]) for i in range(0, frames - bar + 1, bar)]
    out["bar_LUFS_range"] = [round(min(bars), 1), round(max(bars), 1)]
    out["over_rest_dB"], out["tuning_cents_median_worst"] = info["over_rest"], info["tuning"]
    parts = defaultdict(list)
    for n in info["notes"]:
        parts[n["part"]].append(n)
    out["parts"] = {}
    for part, notes in parts.items():
        repeats = sum(a["file"] == b["file"] for a, b in zip(notes, notes[1:]))
        out["parts"][part] = dict(
            notes=len(notes), takes=len({n["file"] for n in notes}), most_used=Counter(
                n["file"] for n in notes).most_common(1)[0][1], back_to_back=repeats,
            widest_stretch=max(abs(n["semitones"]) for n in notes),
            timing_ms=round(float(np.std([n["ms"] for n in notes])), 1),
            level_dB=info["stems"][part][0], speech_band_dB=info["stems"][part][1],
            rumble_dB=info["stems"][part][2])
    (OUT / f"{title}-check.json").write_text(json.dumps(out, indent=1))
    fig, axes = plt.subplots(2, 1, figsize=(13, 6.4), layout="constrained", height_ratios=[3, 1])
    f, t, s = signal.spectrogram(mid, SR, nperseg=4096, noverlap=3072)
    axes[0].pcolormesh(t, f, 10 * np.log10(s + 1e-14), cmap="magma", vmin=-105, vmax=-45, rasterized=True)
    axes[0].set(yscale="log", ylim=(35, 16000), ylabel="Hz", title=title)
    axes[0].axhspan(1000, 4000, color="white", alpha=0.07)
    columns = mid[:frames // 400 * 400].reshape(-1, 400)
    axes[1].fill_between(np.arange(len(columns)) * 400 / SR, columns.min(1), columns.max(1))
    axes[1].set(xlim=(0, frames / SR), ylim=(-1, 1), xlabel="seconds")
    at = 0
    for name, size in info["sections"]:
        axes[1].text(at * sixteenth / SR, 0.75, name, fontsize=8)
        for axis in axes:
            axis.axvline(at * sixteenth / SR, color="gray", lw=0.6)
        at += size
    fig.savefig(OUT / f"{title}.png", dpi=80)
    print(json.dumps({k: v for k, v in out.items() if k != "parts"}))
    for part, row in out["parts"].items():
        print("  ", part, row)
    bad = [abs(out["LUFS"] - info["target"]) > 0.6, out["dBTP"] > -1, not out["whole"],
           max(out["edges_dB"]) > -45 if info["once"] else out["join_kink_over_neighbors"] > 1.5, any(p["widest_stretch"] > 3 for p in out["parts"].values())]
    return any(bad)


if __name__ == "__main__":
    sys.exit(check(sys.argv[1]))
