"""The tune and its forms, as note data.

A token is a MIDI note and a length in sixteenths (two if absent). A dot rests.
^ scoops up into the note and ! cuts it short. A bar has 16 sixteenths.
"""

from dataclasses import dataclass

# "The Sidestep". The hook climbs A C F, then slips down F E Eb D as if nothing happened.
# The tune fits F major and D minor, so the town and the desert can sing the same lie.
HOOK = "69:2 72:2 77:4 76:2 75:2 74:4"
OPENING = [HOOK, "72:2 74:2 69:6 .6", "67:2 70:2 74:5 73:1 72:2 70:4", "69:2 70:2 67:4 64:6 .2"]
CLIMB = "74:2 77:2 79:6 77:2 74:4"
FALL = "74:3 73:1 70:4 67:3 69:1 64:4"
TOWN = [*OPENING, HOOK, CLIMB, FALL, "65:6 .6 67:2 68:2"]
DESERT = [*OPENING, HOOK, CLIMB, FALL, "65:3 64:1 62:8^ .4"]
TOWN_CHORDS = ["F6", "D7", "Gm7", "C7", "F6", "Bb6/G7", "Gm7/C7", "F6"]
DESERT_CHORDS = ["Dm", "Dm", "Gm", "A7", "Dm", "Bb", "Gm/A7", "Dm"]


@dataclass
class Section:
    name: str
    chords: list
    lead: str
    bars: list
    shift: int = 0
    # Extra written lines: part name, transposition and bars.
    others: tuple = ()


REST = "."

# House band, 112 beats a minute, 28 bars. Eighth notes swing.
house = [
    Section("Doors open", ["F6", "D7", "Gm7", "C7"], "piano",
            [REST, REST, ".8 70:2 74:2 77:2! .2", "76:2! .2 72:2! .6 67:2 68:2"]),
    Section("The Sidestep", TOWN_CHORDS, "piano", TOWN),
    Section("Alibi", ["Dm", "A7", "Dm", "D7", "Gm7", "F6/D7", "G7", "C7"], "harp",
            ["69:4^ 74:6 72:2 69:4", "70:2 69:2 67:4 64:6 .2", "65:4^ 69:6 67:2 65:4", "66:2 69:2 72:8 .4",
             "74:4^ 77:6 74:2 70:4", "72:4 69:4 66:2 69:2 72:4", "71:6 74:2 71:4 67:4", "67:8 .8"],
            others=(("piano", 0, [REST, ".12 73:2! 76:2!", REST, ".12 78:2! 74:2!",
                                  REST, REST, REST, ".8 64:2! .2 67:2 68:2"]),)),
    Section("Told again", [*TOWN_CHORDS[:4], *TOWN_CHORDS[4:7], "F6/C7"], "banjo",
            [*OPENING, REST, REST, REST, REST], -12,
            others=(("piano", 0, [".14 81:2!", ".10 78:2 74:2 72:2", ".14 77:2!", ".10 76:2 74:2 72:2",
                                  HOOK, CLIMB, FALL, "65:4 .2 69:2! 67:2! 64:2! 60:4"]),)),
]

# Desert road, 72 beats a minute, 18 bars, straight time.
desert = [
    Section("Heat", ["Dm", "Dm"], "fender", [".8 50:8", ".8 57:4 .4"]),
    Section("The Sidestep", DESERT_CHORDS, "fender",
            [*DESERT[:7], "65:3 64:1 62:12"], -12,
            others=(("harp", 0, [REST, ".12 65:4", REST, ".12 73:4", REST, REST, REST, ".8 69:8^"]),)),
    Section("Horizon", ["Bb", "F", "Gm", "A7"], "harp",
            ["74:10^ 72:2 70:4", "72:10 .2 69:4", "70:6 69:2 67:8", "64:4 67:4 69:6 .2"],
            others=(("fender", 0, [".12 53:4", ".12 57:4", ".12 55:4", ".12 52:2 49:2"]),)),
    Section("Last light", DESERT_CHORDS[4:], "harp", [HOOK, CLIMB, FALL, "65:3 64:1 62:10 .2"],
            others=(("fender", -12, [REST, REST, FALL, "65:3 64:1 62:12"]),)),
]

# Sundown, 84 beats a minute, 16 bars. The hook's F E Eb D turns into a low figure over a D pedal.
# All four passes keep one level, so the loop never sounds like a clock or a count.
FIGURE = ["50:3 57:3 53:2 52:2 51:2 50:4", "50:3 57:3 58:4 57:6",
          "50:3 58:3 55:2 54:2 53:2 50:4", "49:3 55:3 58:4 57:6"]
SUNDOWN_CHORDS = ["Dm", "Dm", "Gm", "A7"]
sundown = [
    Section("Dust", SUNDOWN_CHORDS, "fender", FIGURE,
            others=(("archtop", 0, [REST, ".10 69:6", REST, ".10 64:6"]),)),
    Section("Eyes", SUNDOWN_CHORDS, "fender", FIGURE,
            others=(("harp", 0, ["69:12^ .4", ".8 65:8", "67:12^ .4", "64:12 .4"]),)),
    Section("The Sidestep, slowly", SUNDOWN_CHORDS, "fender", FIGURE,
            others=(("archtop", 0, ["69:4 72:4 77:8", "76:4 75:4 74:6 .2",
                                    "67:4 70:4 74:8", "73:4 70:4 69:6 .2"]),)),
    Section("Rope", SUNDOWN_CHORDS, "fender", FIGURE,
            others=(("harp", 0, [REST, ".4 74:4^ 72:8", "70:12 .4", "69:6 70:2 69:6 .2"]),)),
]

PIECES = {"house": (112, house), "desert": (72, desert), "sundown": (84, sundown)}
