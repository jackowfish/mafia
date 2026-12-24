"""Play the charts with recorded instruments in one room, as loops with no edge.

Every tail wraps from the last bar into the first, so the end of a file is its start.
"""

import json
import random
import subprocess
import sys
from collections import defaultdict
from functools import lru_cache

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from arrange import score
from charts import ONCE
from samples import CACHE, pitch_of
from scipy import ndimage, signal

OUT = CACHE.parents[1]
SR = 44100
GUARD = SR // 4
TARGET = defaultdict(lambda: -16.0, night=-23.0, nominations=-20.0, runoff=-20.0, reveal=-18.0, hung=-18.0)
# A piece that plays once has a short start and a tail for the room.
START, TAIL = round(0.1 * SR), round(3.4 * SR)
SWING = {"house": 0.3, "town": 0.3, "nominations": 0.2, "runoff": 0.2}
UNPITCHED = {"brush", "stir", "kick", "foot", "floor"}
BOWED = {"harp", "bow"}
# These have one recorded strength, so the renderer softens the tone of quiet notes.
ONE_LAYER = {"piano", "banjo"}

# Loudness in dB, pan, room send, high-pass in Hz, high shelf in dB, release in seconds.
DESK = {
    "piano": (-18.5, -0.18, 0.16, 90, -2.0, 0.14),
    "banjo": (-21.5, 0.38, 0.14, 160, -3.0, 0.09),
    "archtop": (-23.0, -0.42, 0.15, 110, -2.0, 0.10),
    "fender": (-18.5, 0.10, 0.24, 75, -5.0, 0.16),
    "bass": (-18.0, 0.0, 0.05, 36, -4.0, 0.07),
    "bow": (-24.0, 0.12, 0.22, 34, -7.0, 0.45),
    "harp": (-19.5, 0.22, 0.26, 220, -9.0, 0.09),
    "brush": (-25.0, 0.14, 0.12, 180, -4.0, 0.12),
    "stir": (-34.0, 0.18, 0.08, 400, -5.0, 0.12),
    "foot": (-34.0, -0.30, 0.10, 500, -4.0, 0.06),
    "kick": (-26.0, 0.0, 0.05, 38, -5.0, 0.10),
    "floor": (-24.0, -0.22, 0.26, 40, -5.0, 0.20),
}
# Changes to the desk for one piece.
MOVES = {
    "house": {"harp": 1.5, "banjo": -0.5},
    "desert": {"archtop": -2.0, "bass": -2.0, "floor": -2.0, "harp": -0.5},
    "sundown": {"harp": 0.0, "archtop": 0.5, "bow": -1.0},
    "night": {"harp": -6.0, "archtop": -3.0, "bow": -1.0},
    "nominations": {"bass": -1.0, "fender": 0.0, "archtop": 2.5, "stir": 1.0},
    "runoff": {"fender": -2.0, "bow": -1.0, "floor": -3.0},
    "town": {"harp": 0.0},
    "mafia": {"archtop": -2.0, "bass": -2.0, "floor": -2.0, "harp": 1.0},
}
# Small fader moves in dB for one section, so that no part of a loop jumps out.
RIDES = {
    "house": {"Doors open": 0.8, "Alibi": -0.6},
    "desert": {"Heat": 1.0, "Last light": -0.7},
    "sundown": {"Dust": 0.6, "Eyes": -0.5},
}
# Late or early placement in milliseconds, then the spread of one player.
FEEL = {"piano": (0, 6), "banjo": (-3, 6), "archtop": (3, 6), "fender": (2, 8), "bass": (-2, 4), "bow": (-60, 20),
        "harp": (6, 9), "brush": (6, 5), "stir": (0, 14), "foot": (2, 4), "kick": (0, 4), "floor": (4, 6)}


@lru_cache(None)
def load(file):
    x, _ = sf.read(CACHE / file, always_2d=True, dtype="float32")
    return x if x.shape[1] == 2 else np.repeat(x[:, :1], 2, axis=1)


class Band:
    """Choose a take for each note, close in pitch and strength, and avoid the last two."""

    def __init__(self, title):
        self.rng = random.Random(f"{title} band")
        self.takes = defaultdict(list)
        for e in json.loads((CACHE / "bank.json").read_text()):
            self.takes[e["part"]].append(e)
        self.recent = defaultdict(list)

    def choose(self, note):
        takes = self.takes[note.part]
        layers = sorted({e["layer"] for e in takes})
        want = layers[0] + (layers[-1] - layers[0]) * min(1, max(0, (note.velocity - 0.25) / 0.65))

        def cost(e):
            c = 0.0 if len(layers) == 1 else 2.0 * abs(e["layer"] - want) / (layers[-1] - layers[0]) * 1.5
            if "pitch" in e:
                c += abs(e["pitch"] - note.pitch) * 1.1
            if e["file"] in self.recent[note.part]:
                # A piano has one string set for each key, so its repeats stay on that key.
                c += 0.9 if note.part == "piano" else 2.2
            if note.part == "harp":
                steady = e["tone"] in ("Normal", "Accented")
                c += 0.8 if steady == (note.length >= 6) else 0
                c += 1.0 if e["tone"] == "Soft" else 0
                # A reed that speaks late drags the tune.
                c += e["attack"] / 45 if e["attack"] <= 100 else 9
            return c + self.rng.random() * 0.7

        best = min(takes, key=cost)
        self.recent[note.part] = (self.recent[note.part] + [best["file"]])[-2:]
        return best

    def sound(self, note, unit):
        e = self.choose(note)
        rng = self.rng
        audio = load(e["file"])
        release = DESK[note.part][5]
        seconds = note.length * unit * (0.42 if note.mark == "!" else 1.0 if note.part in BOWED else 0.96)
        cents = rng.gauss(0, 2.5)
        speed = e["rate"] / SR
        shift = 0.0
        if "pitch" in e:
            shift = note.pitch - e["pitch"]
            if note.part == "piano":
                # Keep a third of the old piano's own drift.
                shift += 0.33 * (e["pitch"] - round(e["pitch"]))
        speed *= 2 ** ((shift + cents / 100) / 12)
        lead_in = min(e["start"], int(0.012 * e["rate"]))
        begin = e["start"] - lead_in
        if note.part == "stir":
            begin = rng.randrange(0, int((e["seconds"] - seconds - 0.5) * e["rate"]))
            lead_in = 0
        count = int((seconds + release) * SR + lead_in / speed)
        ratio = np.full(count, speed)
        if note.mark == "^":
            # A player bends the reed up into the note.
            t = np.arange(count) / SR
            ratio *= 2 ** (-0.55 * np.exp(-t / 0.055) / 12)
        position = begin + np.cumsum(ratio) - ratio[0]
        position = position[position < len(audio) - 2]
        first = max(0, int(position[0]) - 32)
        piece = audio[first:int(position[-1]) + 32]
        y = np.stack([ndimage.map_coordinates(piece[:, c], [position - first], order=3) for c in (0, 1)], 1)
        t = np.arange(len(y)) / SR - lead_in / speed / SR
        y *= np.clip((t[:, None] + lead_in / speed / SR) / 0.003, 0, 1)
        tail = np.clip((seconds + release - t) / release, 0, 1)
        y *= (0.5 - 0.5 * np.cos(np.pi * tail))[:, None]
        if note.part == "stir":
            swell = np.sin(np.pi * np.clip(t / (seconds + release), 0, 1)) ** 1.3
            y *= swell[:, None]
        if note.part == "bow":
            y *= (0.5 - 0.5 * np.cos(np.pi * np.clip(t / 0.5, 0, 1)))[:, None]
        if note.part == "harp" and note.length >= 4:
            # A breath grows a little and then eases off.
            y *= np.interp(t / seconds, [0, 0.35, 0.8, 1], [0.86, 1.0, 0.95, 0.72])[:, None]
        if note.part in ONE_LAYER:
            corner = 1400 + 8500 * max(0.0, note.velocity - 0.2) ** 1.2
            y = signal.sosfilt(signal.butter(1, min(corner, 15000), fs=SR, output="sos"), y, axis=0)
        elif note.part in BOWED:
            y = signal.sosfilt(signal.butter(2, 4200, fs=SR, output="sos"), y, axis=0)
        # Plucks and hits need equal peaks as well as equal averages, or single takes jump out.
        level = e["rms"] if note.part in BOWED else e["rms"] ** 0.55 * (e["peak"] / 4.5) ** 0.45
        gain = (note.velocity * rng.uniform(0.95, 1.05)) ** 1.5 / level
        early = max(0, e["attack"] - 20) * SR / 1000 if note.part == "harp" else 0
        return y * gain, int(lead_in / speed + early), e, shift


def swing(t, amount):
    """Delay the off-beat eighths and squeeze the sixteenths around them."""
    beat, inside = divmod(t, 4)
    return beat * 4 + (inside * (2 + amount) / 2 if inside < 2 else 2 + amount + (inside - 2) * (2 - amount) / 2)


def wrap_filter(sos, x):
    """Filter a loop as if it had already played for a while."""
    warm = min(len(x), SR * 2)
    return signal.sosfilt(sos, np.vstack([x[-warm:], x]), axis=0)[warm:]


def shelf(x, hz, gain, kind="high"):
    a, w = 10 ** (gain / 40), 2 * np.pi * hz / SR
    c, k, s = np.cos(w), np.sin(w) / np.sqrt(2) * np.sqrt(a) * 2, 1 if kind == "high" else -1
    b = [a * ((a + 1) + s * (a - 1) * c + k), -2 * s * a * ((a - 1) + s * (a + 1) * c),
         a * ((a + 1) + s * (a - 1) * c - k)]
    d = [(a + 1) - s * (a - 1) * c + k, 2 * s * ((a - 1) - s * (a + 1) * c), (a + 1) - s * (a - 1) * c - k]
    return wrap_filter(np.r_[b, d][None] / d[0], x)


def bell(x, hz, q, gain):
    a, w = 10 ** (gain / 40), 2 * np.pi * hz / SR
    k = np.sin(w) / (2 * q)
    b, d = [1 + k * a, -2 * np.cos(w), 1 - k * a], [1 + k / a, -2 * np.cos(w), 1 - k / a]
    return wrap_filter(np.r_[b, d][None] / d[0], x)


def room(send, seconds, dark):
    """One shared wooden room: a few early reflections, then a short diffuse tail."""
    rng = np.random.default_rng(1881)
    n = int(SR * seconds * 1.4)
    t = np.arange(n) / SR
    wet = np.zeros_like(send)
    for c in range(2):
        tail = rng.normal(size=n) * 10 ** (-3 * t / seconds) * np.clip((t - 0.014) / 0.02, 0, 1)
        tail = signal.sosfilt(signal.butter(2, [180, dark], "bandpass", fs=SR, output="sos"), tail)
        tail /= np.linalg.norm(tail)
        for ms, level in ((9, 0.34), (17, 0.28), (26, 0.22), (37, 0.17)):
            tail[int((ms + 2.7 * c) * SR / 1000)] += level
        mono = 0.72 * send[:, c] + 0.28 * send[:, 1 - c]
        wet[:, c] = signal.oaconvolve(np.r_[mono[-n:], mono], tail)[n:n + len(mono)]
    return wet


def level_of(x):
    """Return the loudness of the parts of a bus where it plays."""
    block = SR // 5
    power = (x[:len(x) // block * block].reshape(-1, block, 2) ** 2).mean((1, 2))
    return np.sqrt(np.percentile(power[power > power.max() * 0.02], 70))


def limit(x, ceiling):
    peak = np.abs(signal.resample_poly(np.vstack([x[-64:], x, x[:64]]), 4, 1, axis=0)).max(1)
    peak = peak[256:256 + 4 * len(x)].reshape(-1, 4).max(1)
    gain = np.minimum(1, ceiling / np.maximum(peak, 1e-9))
    gain = ndimage.minimum_filter1d(gain, 441, mode="wrap")
    return x * ndimage.uniform_filter1d(gain, 441, mode="wrap")[:, None]


def render(title):
    tempo, form, notes = score(title)
    unit = 15 / tempo
    length = 16 * sum(len(s.bars) for s in form)
    start = START if title in ONCE else 0
    frames = round(length * unit * SR) + (START + TAIL if title in ONCE else 0)
    band = Band(title)
    buses = defaultdict(lambda: np.zeros((frames, 2)))
    log = []
    drift = 0.0
    for note in notes:
        y, before, take, shift = band.sound(note, unit)
        late, spread = FEEL[note.part]
        # The whole band leans together a little, on top of the spread of each player.
        drift = 0.97 * drift + band.rng.gauss(0, 0.5)
        ms = late + drift + max(-2.2 * spread, min(2.2 * spread, band.rng.gauss(0, spread)))
        beat = swing(note.time, SWING[title]) if title in SWING else note.time
        at = start + round((beat * unit + ms / 1000) * SR) - before
        np.add.at(buses[note.part], np.arange(at, at + len(y)) % frames, y)
        log.append(dict(bar=int(note.time // 16) + 1, beat=round(note.time % 16 / 4 + 1, 2), part=note.part,
                        pitch=note.pitch if note.part not in UNPITCHED else None, sixteenths=round(note.length, 2),
                        velocity=round(note.velocity, 2), ms=round(ms, 1), take=take["path"], file=take["file"],
                        repo=take["repo"], semitones=round(shift, 2), written=note.written))
    master = np.zeros((frames, 2))
    send = np.zeros_like(master)
    stems = {}
    for part, x in buses.items():
        db, pan, wet, low, high, _ = DESK[part]
        x = wrap_filter(signal.butter(2, low, "highpass", fs=SR, output="sos"), x)
        x = shelf(x, 3200, high)
        mid = x.mean(1, keepdims=True)
        x = (mid + (x - mid) * 0.6) * np.sqrt([1 - pan, 1 + pan])
        if part in ("fender", "harp"):
            # Both are bright where consonants are, so they give way there.
            x = bell(x, 2700, 0.7, -6.0)
        if part == "fender":
            # An amplifier tremolo with a whole number of cycles in the loop.
            cycles = round(frames / SR * 5.1)
            phase = 2 * np.pi * cycles * np.arange(frames) / frames
            x *= (1 - 0.16 * (1 + np.sin(phase)))[:, None]
        x *= 10 ** ((db + MOVES.get(title, {}).get(part, 0)) / 20) / level_of(x)
        stems[part] = x
        master += x
        send += x * wet
    master += room(send, *((0.55, 5200) if title in ("house", "town") else (2.2, 3000) if title == "night" else (1.5, 3800)))
    # Leave a shallow space for speech, and warm the bottom for a television.
    master = bell(master, 2400, 0.8, -2.5)
    master = bell(master, 190, 0.9, 1.0)
    power = ndimage.uniform_filter1d((master**2).mean(1), SR // 8, mode="wrap")
    # The running mean can fall just below zero in silence.
    power = np.maximum(power, 0)
    threshold = np.sqrt(np.percentile(power, 80))
    gain = np.maximum(1, np.sqrt(power) / threshold) ** (1 / 1.7 - 1)
    master *= ndimage.uniform_filter1d(gain, SR // 20, mode="wrap")[:, None]
    rides = np.concatenate([np.full(16 * len(s.bars) * 100, RIDES.get(title, {}).get(s.name, 0.0)) for s in form])
    rides = np.interp(np.arange(frames), np.arange(len(rides)) * unit * SR / 100, rides)
    master *= 10 ** (ndimage.uniform_filter1d(rides, SR, mode="wrap") / 20)[:, None]
    meter = pyln.Meter(SR)
    for _ in range(3):
        around = master if title in ONCE else np.vstack([master, master[:SR]])
        master = limit(master * 10 ** ((TARGET[title] - meter.integrated_loudness(around)) / 20), 10 ** (-2 / 20))
    guard = GUARD
    if title in ONCE:
        guard = 0
        master[-SR // 2:] *= np.linspace(1, 0, SR // 2)[:, None] ** 2
    sf.write(OUT / f"{title}.wav", master, SR, "PCM_24")
    # A quarter of a second of the loop itself guards both ends. A player can then loop exactly.
    guarded = np.vstack([master[len(master) - guard:], master, master[:guard]]).astype("f")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-b:a", "192k", OUT / f"{title}.mp3"], input=guarded.tobytes(), check=True)
    balance, inside = {}, signal.butter(2, [220, 1800], "bandpass", fs=SR, output="sos")
    heard = {part: signal.sosfilt(inside, x, axis=0) for part, x in stems.items()}
    everything = sum(heard.values())
    lines = defaultdict(list)
    tuning = defaultdict(list)
    for n in notes:
        if not n.written or n.length < 2:
            continue
        a = start + round((n.time + 0.3) * unit * SR)
        b = min(frames, a + round(min(n.length, 6) * unit * SR * 0.8))
        own, rest = heard[n.part][a:b], everything[a:b] - heard[n.part][a:b]
        bar = int(n.time // 16)
        name = [s.name for s in form for _ in s.bars][bar]
        lines[f"{name}: {n.part}"].append(10 * np.log10((own**2).mean() / ((rest**2).mean() + 1e-12)))
        if n.length >= 4 and n.part != "piano":
            tuning[n.part].append(100 * (pitch_of(stems[n.part][a:b].mean(1), SR, n.pitch) - n.pitch))
    for part, x in stems.items():
        band_power = signal.sosfilt(signal.butter(4, [1000, 4000], "bandpass", fs=SR, output="sos"), x, axis=0)
        low = signal.sosfilt(signal.butter(4, 25, fs=SR, output="sos"), x, axis=0)
        balance[part] = [round(10 * np.log10((y**2).mean()), 1) for y in (x, band_power, low)]
    meta = dict(title=title, tempo=tempo, frames=frames, guard=guard, once=title in ONCE, target=TARGET[title], seconds=frames / SR, stems=balance,
                over_rest={k: round(float(np.median(v)), 1) for k, v in lines.items()},
                tuning={k: [round(float(np.median(v)), 1), round(float(np.max(np.abs(v))), 1)] for k, v in tuning.items()},
                sections=[[s.name, 16 * len(s.bars)] for s in form], notes=log)
    (OUT / f"{title}.json").write_text(json.dumps(meta, indent=1))
    print(title, f"{frames / SR:.2f}s", len(notes), "notes", flush=True)


if __name__ == "__main__":
    render(sys.argv[1])
