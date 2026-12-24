"""Read the charts and write the backing parts, in sixteenths."""

import random
import re
from dataclasses import dataclass

from charts import PIECES

ROOTS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
QUALITIES = {"": (0, 4, 7), "m": (0, 3, 7), "6": (0, 4, 7, 9), "7": (0, 4, 7, 10), "m7": (0, 3, 7, 10)}


@dataclass
class Note:
    time: float
    part: str
    pitch: int
    length: float
    velocity: float
    written: bool = False
    mark: str = ""


def chord(name):
    letter, flat, quality = re.fullmatch(r"([A-G])(b?)(m7|m|6|7|)", name).groups()
    root = (ROOTS[letter] - len(flat)) % 12
    return root, [(root + i) % 12 for i in QUALITIES[quality]]


def halves(name):
    """Return the chord of each half bar."""
    first, _, second = name.partition("/")
    return first, second or first


def read(bar):
    t = 0
    for token in bar.split():
        mark = token[-1] if token[-1] in "^!" else ""
        pitch, _, length = token.strip("^!").partition(":")
        if pitch.startswith("."):
            t += int(pitch[1:] or 16)
        else:
            d = int(length or 2)
            yield t, int(pitch), d, mark
            t += d
    if t != 16:
        raise ValueError(f"{bar!r} has {t} sixteenths")


def near(pc, target):
    """Return the note of this pitch class that is closest to the target."""
    return target + (pc - target + 6) % 12 - 6


def voicing(name, centre, previous):
    """Choose three close chord notes, the third and the seventh first, with small moves."""
    root, tones = chord(name)
    picks = [tones[1], tones[-1], tones[2] if len(tones) > 3 else root]
    options = []
    for low in range(centre - 8, centre + 5):
        stack = []
        for pc in sorted(picks, key=lambda pc: (pc - low) % 12):
            stack.append(low + (pc - low) % 12)
        if len(set(stack)) == 3 and min(b - a for a, b in zip(stack, stack[1:])) > 1:
            options.append(stack)
    return min(options, key=lambda s: sum(abs(a - b) for a, b in zip(s, previous)) + abs(sum(s) / 3 - centre))


def score(title):
    tempo, form = PIECES[title]
    rng = random.Random(title)
    notes = []
    bars = [(s, j) for s in form for j in range(len(s.bars))]
    names = [halves(s.chords[j]) for s, j in bars]
    shape = {"archtop": [53, 58, 62], "piano": [53, 57, 62]}
    write = {"house": house, "desert": desert, "sundown": sundown, "night": night, "nominations": nominations,
             "runoff": runoff, "hung": hung, "town": town, "mafia": desert, "reveal": reveal}[title]
    for i, (section, j) in enumerate(bars):
        def play(t, part, pitch, length, velocity, written=False, mark="", i=i):
            notes.append(Note(16 * i + t, part, pitch, length, velocity, written, mark))

        lines = [(section.lead, section.shift, section.bars, True)]
        lines += [(part, shift, line, False) for part, shift, line in section.others]
        for part, shift, line, lead in lines:
            for t, pitch, length, mark in read(line[j]):
                velocity = (0.78 if lead else 0.68) + (0.08 if t % 8 == 0 else 0.03 if t % 4 == 0 else -0.05)
                # Lean on long notes and on the top of the phrase.
                velocity += 0.04 * (length >= 6) + 0.05 * (pitch >= 77)
                play(t, part, pitch + shift, length, velocity, True, mark)
        following = names[(i + 1) % len(names)][0]
        write(play, section, i, j, names[i], following, shape, rng)
    return tempo, form, sorted(notes, key=lambda n: (n.time, n.part, n.pitch))


def roll(play, t, part, pitches, length, velocity, spread, lift=0.0):
    for u, pitch in enumerate(pitches):
        play(t + spread * u, part, pitch, length - spread * u, velocity + lift * u)


def house(play, section, i, j, names, following, shape, rng):
    first, second = names
    piano_leads = section.lead == "piano" or section.name == "Told again" and j >= 4
    turn = j % 4 == 3

    # The bass plays in two and walks into each new phrase.
    low = near(chord(first)[0], 41 if chord(first)[0] != 0 else 36)
    if first != second:
        play(0, "bass", low, 7, 0.76)
        play(8, "bass", near(chord(second)[0], 40), 6, 0.72)
    elif turn:
        _, tones = chord(first)
        play(0, "bass", low, 4, 0.76)
        play(4, "bass", near(tones[1], low + 3), 4, 0.62)
        play(8, "bass", near(tones[2], low + 2), 5.5, 0.7)
        play(14, "bass", near(chord(following)[0], 41) - 1, 1.8, 0.58)
    else:
        play(0, "bass", low, 7, 0.76)
        play(8, "bass", near(chord(first)[1][2], low - 4), 6, 0.66)
        if j % 4 == 1:
            play(14, "bass", low, 2, 0.5)

    # The guitar chops two and four. A long strum opens each phrase.
    for half, name in enumerate(names):
        shape["archtop"] = voicing(name, 57, shape["archtop"])
        beat = 8 * half + 4
        roll(play, beat, "archtop", shape["archtop"], 2.6, 0.55 + 0.05 * half, 0.09, -0.03)
        if half == 0 and j % 4 == 0:
            roll(play, 0, "archtop", shape["archtop"], 3.4, 0.42, 0.14)

    # The left hand of the piano rests when another player leads.
    if piano_leads and section.name != "Doors open":
        for half, name in enumerate(names):
            shape["piano"] = voicing(name, 54, shape["piano"])
            pair = shape["piano"][:2]
            if half == 0 and j % 2 == 0:
                play(0, "piano", near(chord(name)[0], 43), 3, 0.52)
            roll(play, 8 * half + 4, "piano", pair, 3, 0.44, 0.07)
    elif section.name == "Doors open":
        # The pianist warms up with a two-handed vamp before the tune.
        shape["piano"] = voicing(first, 57, shape["piano"])
        play(0, "piano", near(chord(first)[0], 43), 4, 0.6)
        roll(play, 4, "piano", shape["piano"], 2.4, 0.5, 0.08)
        if j < 2:
            play(8, "piano", near(chord(first)[1][2], 43), 3, 0.52)
            roll(play, 12, "piano", shape["piano"], 2.4, 0.52, 0.08)
            if j:
                play(14, "piano", 69, 1.5, 0.5)
    elif section.name == "Alibi" and j % 2 == 0:
        shape["piano"] = voicing(first, 58, shape["piano"])
        roll(play, 6, "piano", shape["piano"], 2, 0.46, 0.08)
        roll(play, 12, "piano", shape["piano"], 3, 0.42, 0.08)

    # Banjo rolls come in for half phrases only, below the singer.
    if section.name in ("Alibi", "The Sidestep") and j >= 4 or section.name == "Told again" and j >= 4:
        order = (0, 2, 1, 2, 0, 1, 2, 1) if j % 2 else (0, 1, 2, 0, 1, 2, 0, 2)
        for u, k in enumerate(order):
            name = names[u // 4]
            stack = voicing(name, 57, [53, 57, 62])
            if turn and u >= 6:
                continue
            play(2 * u, "banjo", stack[k], 2, (0.5 if u in (0, 3, 6) else 0.36))

    # Brushes: a swirl, taps on two and four, and a few late ghosts.
    sparse = section.name == "Doors open" and j == 0
    play(0, "stir", 60, 8, 0.42)
    play(8, "stir", 60, 8, 0.38)
    for t in (4, 12):
        play(t, "brush", 60, 3, 0.46 if sparse else 0.58)
        play(t, "foot", 60, 2, 0.42)
    if not sparse:
        for t in ((6, 14), (2, 10), (6, 11), (2, 14))[j % 4]:
            play(t, "brush", 60, 2, rng.uniform(0.2, 0.3))
        play(0, "kick", 60, 3, 0.46)
        play(8 if j % 2 == 0 else 10, "kick", 60, 3, 0.36)
    if turn and i % 8 == 3 or section.name == "Alibi" and j == 7:
        for t, v in ((10, 0.34), (12, 0.46), (13, 0.32), (14, 0.5)):
            play(t, "brush", 60, 2, v)


def desert(play, section, i, j, names, following, shape, rng):
    first, second = names
    # One slow strum a bar rings under the tune, then two single notes fall away.
    for half, name in enumerate(names if first != second else (first,)):
        shape["archtop"] = voicing(name, 55, shape["archtop"])
        stack = shape["archtop"]
        ring = 8 if first != second else 15
        if section.name == "Heat":
            stack = [50, 57, 62]
        start = 8 * half + (0 if j % 2 == 0 or half or first != second else 2)
        roll(play, start, "archtop", stack, ring - start % 8, 0.5, 0.22, 0.03)
        if first == second and j % 2:
            play(10, "archtop", stack[1], 5, 0.4)
            play(13, "archtop", stack[2], 3, 0.36)

    # The bow holds long notes. It changes direction once a bar, slightly early.
    root = near(chord(first)[0], 38)
    if section.name != "The Sidestep" or j >= 4 or j == 3:
        play(0, "bow", root, 8.4 if first != second else 16.6, 0.4)
        if first != second:
            play(8, "bow", near(chord(second)[0], 38), 8.6, 0.4)
    if section.name != "Heat":
        play(0, "bass", root if root >= 36 else root + 12, 10 if first == second else 7, 0.66)
        if first != second:
            play(8, "bass", near(chord(second)[0], 40), 7, 0.6)
    if section.name != "Heat" or j:
        play(0, "floor", 60, 8, 0.42)
        if j % 2:
            play(11, "floor", 60, 6, 0.28)
    if j % 4 == 2:
        play(4, "stir", 60, 10, 0.3)


def sundown(play, section, i, j, names, following, shape, rng):
    # Two bows hold the pedal. They change on different beats, so the drone never breathes in time.
    play(0, "bow", 38, 16.8, 0.5)
    upper = {"Dm": 45, "Gm": 46, "A7": 45}[names[0]]
    play(-0.6, "bow", upper, 16.8, 0.38)
    low = 38 if names[0] != "A7" else 33
    play(0, "bass", low, 5, 0.7)
    play(6, "bass", low, 3, 0.48)
    if j % 2:
        play(12, "bass", {"Dm": 45, "A7": 40}[names[0]], 3, 0.5)
    # Brushed tom in threes. The last hit moves, which stops it from ticking.
    play(0, "floor", 60, 6, 0.56)
    play(6, "floor", 60, 5, 0.4)
    play((11, 12, 10, 13)[(i + i // 4) % 4], "floor", 60, 4, 0.32)
    play((3, 9, 14, 5)[(i * 3 + i // 4) % 4], "brush", 60, 2, 0.26)
    play(4, "stir", 60, 9, 0.34)
    if section.name in ("Dust", "Eyes", "Rope") and j % 2 == 0:
        # These open shapes leave out the third, which the low figure slides past.
        roll(play, 6, "archtop", {"Dm": [57, 62, 69], "Gm": [58, 62, 70]}[names[0]], 9, 0.3, 0.2)


def night(play, section, i, j, names, following, shape, rng):
    # The bow changes every second bar, so a breath of silence never marks an event.
    if j % 2 == 0:
        play(-0.6, "bow", 38, 33, 0.42)
        if j % 4 == 2:
            play(3, "bow", 45, 28, 0.3)
    if j % 4 == 1:
        roll(play, 2, "archtop", {"Dm": [50, 57, 62], "Bb": [50, 58, 65], "Gm": [50, 55, 62], "A7": [52, 57, 61]}[names[0]],
             14, 0.32, 0.4)


def nominations(play, section, i, j, names, following, shape, rng):
    play(0, "stir", 60, 8, 0.38)
    play(8, "stir", 60, 8, 0.34)
    for t in (4, 12):
        play(t, "brush", 60, 3, 0.46)
        play(t, "foot", 60, 2, 0.4)
    for t in ((14,), (6, 11), (10,), (6, 14))[(j + i // 8) % 4]:
        play(t, "brush", 60, 2, rng.uniform(0.2, 0.28))
    if j % 4 == 0:
        play(0, "floor", 60, 6, 0.38)
    # Two quiet guitar notes on some off-beats. Nothing else fills the space for talk.
    if j % 2 == 0:
        shape["archtop"] = voicing(names[0], 55, shape["archtop"])
        roll(play, 4, "archtop", shape["archtop"][:2], 2.2, 0.36, 0.08)


def runoff(play, section, i, j, names, following, shape, rng):
    if j % 2 == 0:
        play(-0.6, "bow", 38, 33, 0.4)
    play(0, "floor", 60, 8, 0.36 if j % 2 == 0 else 0.26)
    if j % 4 == 2:
        shape["archtop"] = voicing(names[0], 57, shape["archtop"])
        roll(play, 4, "archtop", shape["archtop"], 10 if names[0] == names[1] else 3.5, 0.34, 0.25)


def hung(play, section, i, j, names, following, shape, rng):
    roll(play, 0, "archtop", [50, 57, 62], 9, 0.5, 0.2)
    play(0, "bass", 38, 9, 0.68)
    play(0, "floor", 60, 8, 0.5)


def town(play, section, i, j, names, following, shape, rng):
    if i == 0:
        for t, v in ((8, 0.44), (10, 0.5), (12, 0.56), (13, 0.44), (14, 0.66)):
            play(t, "brush", 60, 2, v)
        play(12, "bass", 36, 2, 0.7)
        play(14, "bass", 40, 2, 0.74)
    elif j < 5:
        # Borrow the busiest part of the lobby arrangement, with rolling banjo.
        last = type(section)("Told again", section.chords, section.lead, section.bars)
        house(play, last, i, 4 + j % 3, names, following, shape, rng)
    else:
        for t, length in ((0, 2), (4, 2), (8, 9)):
            roll(play, t, "archtop", [53, 57, 62], length, 0.66, 0.08)
            roll(play, t, "piano", [41, 48, 53, 57], length, 0.6, 0.04)
            play(t, "bass", 41 if t != 4 else 36, length, 0.8)
            play(t, "brush", 60, 3, 0.7)
            play(t, "kick", 60, 3, 0.6)


def reveal(play, section, i, j, names, following, shape, rng):
    """Thumb and fingers of the same guitar under the tune."""
    for half, name in enumerate(names):
        root, tones = chord(name)
        low = near(root, 45)
        single = names[0] == names[1]
        if half and single:
            play(8, "fender", near(tones[2], 50), 7, 0.4)
        else:
            play(8 * half, "fender", low, 15 if single else 7.5, 0.52)
        play(8 * half + 6, "fender", near(tones[1], 55), 6, 0.32)
