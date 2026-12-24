"""Check the written notes before a render: bar lengths, ranges, wrong notes and clashes."""

import sys
from collections import defaultdict

from arrange import chord, halves, read, score
from charts import PIECES

NAMES = "C C# D Eb E F F# G Ab A Bb B".split()
UNPITCHED = {"brush", "stir", "kick", "foot", "floor"}
# Playable ranges of the real instruments. The harmonica starts at middle C.
RANGES = {"piano": (28, 96), "banjo": (40, 71), "archtop": (40, 81), "fender": (40, 81), "bass": (28, 57),
          "bow": (28, 57), "harp": (60, 96)}


def label(n):
    return f"{NAMES[n % 12]}{n // 12 - 1}"


def show(title, form):
    print(f"\n{title}, {PIECES[title][0]} bpm, {sum(len(s.bars) for s in form)} bars")
    for s in form:
        print(f"  {s.name} ({s.lead})")
        for name, bar in zip(s.chords, s.bars, strict=True):
            line = " ".join(f"{label(p + s.shift)}:{d}" for _, p, d, _ in read(bar))
            print(f"    {name:8} {line or '(space)'}")
        for part, shift, bars in s.others:
            assert len(bars) == len(s.bars), (s.name, part)


def main():
    problems = 0
    for title in sys.argv[1:] or PIECES:
        _, form, notes = score(title)
        show(title, form)
        names = [halves(name) for s in form for name in s.chords]
        outside = [(n.part, label(n.pitch), n.time) for n in notes if n.part in RANGES
                   and not RANGES[n.part][0] <= n.pitch <= RANGES[n.part][1]]
        strange, clash = [], []
        for n in notes:
            if n.part in UNPITCHED:
                continue
            at = n.time % (16 * len(names))
            name = names[int(at // 16)][int(at % 16 // 8)]
            if at % 4 < 0.5 and n.length >= 3 and n.pitch % 12 not in chord(name)[1]:
                strange.append(f"{int(at // 16) + 1}.{int(at % 16 // 4) + 1} {n.part} {label(n.pitch)} on {name}")
        pitched = [n for n in notes if n.part not in UNPITCHED]
        for a in pitched:
            for b in pitched:
                overlap = min(a.time + a.length, b.time + b.length) - max(a.time, b.time)
                gap = b.pitch - a.pitch
                if a is not b and gap in (1, 13) and overlap >= 2 and a.part != b.part:
                    clash.append(f"{int(max(a.time, b.time) // 16) + 1}.{max(a.time, b.time) % 16 / 4 + 1:.1f} "
                                 f"{a.part} {label(a.pitch)} / {b.part} {label(b.pitch)} for {overlap:.1f}")
        counts = defaultdict(int)
        for n in notes:
            counts[n.part] += 1
        print("  notes per part:", dict(counts))
        print("  outside range:", outside or "none")
        print("  held non-chord notes on a beat:", *(strange or ["none"]), sep="\n    ")
        print("  semitone or minor ninth for an eighth or more:", *(clash or ["none"]), sep="\n    ")
        problems += len(outside)
    return bool(problems)


if __name__ == "__main__":
    sys.exit(main())
