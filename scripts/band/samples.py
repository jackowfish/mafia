"""Fetch the pinned recordings and measure each one before anything plays it."""

import hashlib
import json
import re
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote

import numpy as np
import soundfile as sf

CACHE = Path.home() / "mafia-evidence/audio/cache/music"
PIANO = "https://github.com/freepats/old-piano-FB/releases/download/2020-04-01/PianoFB-SFZ+FLAC-20200401.7z"
PIANO_SHA = "da35c93967c421b17f7219c12a37830ffd2b19f54f8a0a71203fc6161b079b45"

VCSL = "sgossner/VCSL", "c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e"
BASS = "sfzinstruments/dsmolken.double-bass", "c2985eb647109d2a8f30a70071e3e163339d7396"
ARCHTOP = "sfzinstruments/karoryfer.shinyguitar", "57243cca85277dbcc120ce17c6178032f93c80f3"
FENDER = "freepats/electric-guitar-FSBS-clean", "192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91"
GANJO = "sfzinstruments/ganjo", "ccff5cd5cd3b513873a48994c07724d9d3c39e1c"
BRUSHES = "sfzinstruments/karoryfer.swirly-drums", "c40dafe0011cb2e54c0c220ff0fa308a11fc60f5"

SOFT = {"pp": 1, "p": 1, "Soft": 1, "m": 2, "mf": 2, "Normal": 2, "HandVib": 2, "Vib": 2, "f": 3, "Accented": 3}

# Part, source, path pattern with named groups, octave that the file name gives to middle C.
# The groups are note, layer and mic. The octave is only a hint for the pitch measurement.
PARTS = [
    ("banjo", GANJO, r"Common/Banjo_Common - (?P<note>[A-G]#?\d)(_\d+)?\.wav", 5),
    ("archtop", ARCHTOP, r"Samples/acoustic/(?P<note>[a-g]b?[2-5])_vl(?P<layer>[1-3])_rr[1-4]_1\.wav", 4),
    ("fender", FENDER, r"samples/bridge/(?P<note>[A-G]#?\d)_s\d(?P<layer>_soft)?_0[1-4]\.flac", 4),
    ("bass", BASS, r"pizz/pizz_(?P<note>[a-g]b?\d)_(?P<layer>[fmp])[a-d]\.wav", 4),
    ("bow", BASS, r"arco/arco_(?P<note>[a-g]b?[1-3])_(?P<layer>pp|p|mf)_(up|down)\.wav", 4),
    ("harp", VCSL, r".*Harmonica-Hohner-Special20-[CF]/Sustains/\w+/[\w-]+_"
     r"(?P<layer>Soft|Normal|Vib|HandVib|Accented)_(?P<note>[A-G]\d)\.wav", 3),
    ("brush", BRUSHES, r"Samples/snare_main/snare_hit_vl(?P<layer>[2-9])_rr[1-4]_top\.wav", None),
    ("stir", BRUSHES, r"Samples/snare_stir/stir_dl[1-4]_rr[1-4]\.wav", None),
    ("kick", BRUSHES, r"Samples/marching_kick/marching_kick_vl(?P<layer>[2-7])_rr[1-4]_beater\.wav", None),
    ("foot", BRUSHES, r"Samples/hat_foot/hh_foot_vl(?P<layer>[2-6])_rr[1-4]\.wav", None),
    ("floor", BRUSHES, r"Samples/tom_floor/tom_floor_vl(?P<layer>[1-6])_rr[1-4]\.wav", None),
]
KEYS = {"c": 0, "db": 1, "c#": 1, "d": 2, "eb": 3, "d#": 3, "e": 4, "f": 5, "gb": 6, "f#": 6,
        "g": 7, "g#": 8, "a": 9, "bb": 10, "a#": 10, "b": 11}


def named_pitch(note, middle_c):
    return KEYS[note[:-1].lower()] + 12 * (int(note[-1]) - middle_c) + 60


def fetch(job):
    url, path, blob = job
    if not path.exists():
        part = path.with_suffix(".part")
        subprocess.run(["curl", "--retry", "3", "-fsSL", url, "-o", part], check=True)
        part.rename(path)
    data = path.read_bytes()
    if blob and hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest() != blob:
        raise ValueError(f"{path} does not match the pinned revision")


def pitch_of(x, rate, hint):
    """Measure the tuning around the named note, as a MIDI number.

    The low bass strings have almost no fundamental, so a wider search picks the wrong octave.
    """
    a = x[int(0.08 * rate):int(0.83 * rate)]
    a = (a - a.mean()) * np.hanning(len(a))
    n = 1 << 19
    spec = np.abs(np.fft.rfft(a, n))
    midi = np.arange(hint - 1, hint + 1.001, 0.01)
    f = 440 * 2 ** ((midi - 69) / 12)
    score = np.zeros(len(f))
    for h in range(1, 7):
        bins = np.minimum(np.rint(f * h * n / rate).astype(int), len(spec) - 1)
        score += np.log(spec[bins] / spec.max() + 1e-3) / h**0.5
    return float(midi[np.argmax(score)])


def measure(entry):
    x, rate = sf.read(CACHE / entry["file"], always_2d=True, dtype="float32")
    mono = x.mean(1)
    size = rate // 200
    level = np.sqrt((mono[:len(mono) // size * size].reshape(-1, size) ** 2).mean(1) + 1e-14)
    top = level.max()
    # Slow bows and reeds need a lower threshold than plucks to find their start.
    start = int(np.argmax(level > top * (0.12 if entry["part"] in ("bow", "harp", "stir") else 0.2)))
    after = level[start:]
    quiet = np.flatnonzero(after < top * 0.03)
    # How long the take needs to speak, which is what a listener hears as its place in time.
    smooth = np.convolve(after[:200], np.ones(3) / 3, "same")
    speaks = int(np.argmax(smooth > 0.5 * smooth.max())) * 5
    first = mono[start * size:start * size + rate]
    entry.update(
        attack=speaks,
        peak=float(np.abs(first).max()),
        rate=rate,
        channels=x.shape[1],
        start=start * size,
        seconds=round(len(mono) / rate - start * size / rate, 2),
        ring=round(float((quiet[0] if len(quiet) else len(after)) * size / rate), 2),
        rms=float(np.sqrt(np.mean(np.sort(after[:rate // size] ** 2)[-60:]))),
        floor=round(float(20 * np.log10(np.percentile(level, 3) / top)), 1),
        clipped=int((np.abs(x) > 0.9995).sum()),
    )
    if entry["hint"] is not None:
        entry["pitch"] = round(pitch_of(mono[start * size:], rate, entry["hint"]), 2)
    return entry


def collect():
    CACHE.mkdir(parents=True, exist_ok=True)
    jobs, entries = [], []
    for part, (repo, rev), pattern, middle in PARTS:
        tree = CACHE / f"{rev}.json"
        fetch((f"https://api.github.com/repos/{repo}/git/trees/{rev}?recursive=1", tree, None))
        for node in json.loads(tree.read_text())["tree"]:
            m = re.fullmatch(pattern, node["path"])
            if not m:
                continue
            groups = m.groupdict()
            raw = groups.get("layer")
            layer = int(raw) if raw and raw.isdigit() else SOFT.get(raw, 1 if raw else 2)
            file = node["sha"] + Path(node["path"]).suffix
            url = f"https://raw.githubusercontent.com/{repo}/{rev}/{quote(node['path'])}"
            jobs.append((url, CACHE / file, node["sha"]))
            hint = named_pitch(groups["note"], middle) if groups.get("note") else None
            entries.append(dict(part=part, file=file, path=node["path"], repo=repo, layer=layer, hint=hint,
                                tone=raw))
    piano = CACHE / "piano"
    piano.mkdir(exist_ok=True)
    archive = CACHE / "piano.7z"
    fetch((PIANO, archive, None))
    if hashlib.sha256(archive.read_bytes()).hexdigest() != PIANO_SHA:
        raise ValueError("The piano archive changed")
    if not any(piano.iterdir()):
        subprocess.run(["bsdtar", "-xf", archive, "-C", piano], check=True)
    for path in sorted(piano.glob("*/samples/*.flac")):
        entries.append(dict(part="piano", file=str(path.relative_to(CACHE)), path=path.name, repo="Old Piano FB",
                            layer=2, hint=named_pitch(path.stem, 4), tone=None))
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(fetch, jobs))
    return entries


def main():
    entries = collect()
    with ProcessPoolExecutor(6) as pool:
        bank = list(pool.map(measure, entries, chunksize=8))
    (CACHE / "bank.json").write_text(json.dumps(bank, indent=1))
    print("part      files layers pitches        range  widest gap  floor dB  ring s  clipped  tuning cents")
    for part in dict.fromkeys(e["part"] for e in bank):
        rows = [e for e in bank if e["part"] == part]
        notes = sorted({round(e["pitch"]) for e in rows if "pitch" in e})
        gap = max(np.diff(notes), default=0)
        cents = [100 * (e["pitch"] - round(e["pitch"])) for e in rows if "pitch" in e] or [0]
        print(f"{part:9} {len(rows):5} {len({e['layer'] for e in rows}):6} {len(notes):7} "
              f"{str(notes[:1] + notes[-1:]):>14} {gap:9} {np.median([e['floor'] for e in rows]):11.0f} "
              f"{np.median([e['ring'] for e in rows]):7.2f} {sum(e['clipped'] > 3 for e in rows):7} "
              f"{min(cents):7.0f}..{max(cents):.0f}")


if __name__ == "__main__":
    sys.exit(main())
