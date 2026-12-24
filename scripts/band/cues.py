"""Print TV one-shots from pinned VCSL recordings. listen.py puts them on the page."""

import hashlib
import json
import math
import re
import subprocess
from urllib.parse import unquote
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

HERE = Path(__file__).parent
OUT = Path.home() / "mafia-evidence/audio"
SR = 44100
METER = pyln.Meter(SR)
# Title, public event, target LUFS, layers (key, offset ms, playback %, gain dB, length ms).
CUES = {
    "join": ("Spurs at the door", "A boot hits the boards and a spur jingles when a new seat appears.", -23,
             [("tap", 0, 84, -3, 335), ("spurs", 29, 122, 0, 595)]),
    "deal": ("Across the felt", "A card skims the table and lands flat once per public deal.", -24,
             [("swish", 0, 110, -3, 140), ("snap", 92, 125, 0, 195)]),
    "point": ("That one", "A little wooden tick marks a completed nomination or runoff submission.", -28,
              [("tick", 0, 108, 0, 185), ("rub", 0, 135, -11, 90)]),
    "vote": ("In the box", "A heavier hollow clunk marks a rise in the public ballot count.", -26,
             [("knock", 0, 74, -2, 275), ("tap", 18, 90, 0, 320)]),
    "open": ("Clear the table", "A scrape and a board slap call the room to nominations.", -22,
             [("rub", 0, 74, -3, 235), ("snap", 165, 80, 0, 340), ("tap", 174, 92, -2, 340)]),
    "trial": ("Order in court", "One handbell rings as the accused take the floor.", -22,
              [("bell", 0, 81, 0, 1350), ("clave", 0, 73, -8, 250)]),
    "hang": ("Trapdoor", "A latch catches and the boards drop for every public hanging, regardless of role.", -22,
             [("crank", 0, 68, -5, 288), ("thump", 202, 72, 0, 850), ("snap", 207, 62, -4, 410)]),
    "tie": ("Back to arguing", "A loose rattle trails off when the jury ties.", -23,
            [("rattle", 0, 92, 0, 1210)]),
}


def load():
    bank = {}
    manifest = HERE.joinpath("SAMPLES.md").read_text()
    for key, name, url, blob in re.findall(
        r"^\| (\w+) \| \[([^\]]+)\]\(([^)]+)\) \| ([0-9a-f]{40}) \|$", manifest, re.M
    ):
        path = OUT / "cache" / name
        if not path.exists():
            raw = url.replace("github.com/", "raw.githubusercontent.com/").replace("/blob/", "/")
            subprocess.run(["curl", "-fsSL", "--retry", "2", raw, "-o", path], check=True)
        data = path.read_bytes()
        if hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest() != blob:
            raise ValueError(f"Bad recording in cache: {name}")
        audio, rate = sf.read(path, always_2d=True)
        bank[key] = audio, rate, unquote(url.split("/")[9]), name
    return bank


def levels(x):
    padded = np.pad(x, ((0, max(0, SR * 2 // 5 - len(x))), (0, 0)))
    return METER.integrated_loudness(padded), 20 * np.log10(abs(resample_poly(x, 4, 1)).max())


def render(bank, name, layers, target):
    mix = np.zeros((SR * 2, 2))
    end = 0
    for key, delay, speed, gain, length in layers:
        audio, rate, _, _ = bank[key]
        take = resample_poly(audio, SR * 100, rate * speed)
        start = max(0, np.flatnonzero(abs(take).max(axis=1) > abs(take).max() * .04)[0] - 100)
        take = take[start:start + length * SR // 1000]
        take *= 10 ** (gain / 20) / abs(take).max()
        fade = len(take) // 3
        take[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade))[:, None] ** 2
        take[:24] *= np.linspace(0, 1, 24)[:, None]
        offset = delay * SR // 1000
        mix[offset:offset + len(take)] += take
        end = max(end, offset + len(take))
    mix = mix[:end]
    loud, peak = levels(mix)
    mix *= 10 ** (min(target - loud, -2 - peak) / 20)
    wav, mp3 = OUT / f"{name}.wav", OUT / f"{name}.mp3"
    sf.write(wav, mix, SR, subtype="PCM_24")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-b:a", "224k", mp3], check=True)
    decoded, rate = sf.read(mp3, always_2d=True)
    loud, peak = levels(decoded)
    if rate != SR or len(decoded) != end or not math.isfinite(loud) or peak >= -1:
        raise ValueError(f"Check failed for {name}: {rate}, {len(decoded)}, {loud}, {peak}")
    print(f"{name:7} {end/SR:.3f}s {loud:.1f} LUFS {peak:.1f} dBTP")
    return decoded, loud, peak


def main():
    (OUT / "cache").mkdir(parents=True, exist_ok=True)
    bank = load()
    fig, axes = plt.subplots(4, 2, figsize=(10, 7), layout="constrained")
    log = {}
    for axis, (name, (title, detail, target, layers)) in zip(axes.flat, CUES.items(), strict=True):
        x, loud, peak = render(bank, name, layers, target)
        axis.specgram(x.mean(axis=1), Fs=SR, NFFT=512, noverlap=448, cmap="magma", vmin=-105, vmax=-50)
        axis.set_title(name)
        axis.set_ylim(0, 16000)
        log[name] = dict(seconds=len(x)/SR, LUFS=loud, dBTP=peak,
                         layers=[dict(file=bank[key][3], ms=d, speedPercent=s, dB=g, limitMs=t)
                                 for key, d, s, g, t in layers])
    fig.savefig(OUT / "effects.png")
    (OUT / "checks.json").write_text(json.dumps(log, indent=2))


if __name__ == "__main__":
    main()
