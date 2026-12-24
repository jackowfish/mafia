"""Draws the pixel art for the Paper screens. Run: python3 design/make_art.py"""
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).parent / "art"
INK = "#2A1714"


def rgb(value):
    return tuple(int(value[i:i + 2], 16) for i in (1, 3, 5))


def save(image, name, scale):
    size = (image.width * scale, image.height * scale)
    image.resize(size, Image.NEAREST).save(OUT / f"{name}.png")


def felt(name, width, height, scale, turns):
    colors = np.array([rgb(c) for c in ("#0E2A26", "#133630", "#184239", "#1B4A3F", "#215648")], dtype=np.uint8)
    y, x = np.mgrid[0:height, 0:width].astype(float)
    span = max(width, height)
    u, v = (x - width * 0.5) / span * 6, (y - height * 0.48) / span * 6
    radius = np.hypot(u, v)
    angle = np.arctan2(v, u) + turns / (radius + 0.7)
    u, v = radius * np.cos(angle), radius * np.sin(angle)
    for i in range(1, 5):
        u, v = u + 0.55 / i * np.sin(i * 1.3 * v + 1.7 * i), v + 0.55 / i * np.cos(i * 1.2 * u + 0.6 * i)
    shade = 0.5 + 0.5 * np.sin(u * 1.5 + v * 1.1)
    shade = shade * 0.95 - 0.22 * np.clip(radius / 3, 0, 1) ** 2
    dither = ((x + y) % 2) * 0.05
    level = np.clip(((shade + dither) * len(colors)).astype(int), 0, len(colors) - 1)
    save(Image.fromarray(colors[level]), name, scale)


HATS = {
    "stetson": ["......####......", ".....######.....", ".....######.....", "....bbbbbbbb....", ".##############.", "..############.."],
    "bowler": ["................", ".....######.....", "....########....", "....########....", "....bbbbbbbb....", "...##########..."],
    "tophat": [".....######.....", ".....######.....", ".....######.....", ".....######.....", ".....bbbbbb.....", "...##########..."],
    "bonnet": ["................", ".....######.....", "...##########...", "..###bbbbbb###..", "..##........##..", "..#..........#.."],
    "sombrero": ["......####......", "......####......", ".....######.....", ".....bbbbbb.....", "################", ".##############."],
    "flower": ["................", "..........bb....", "...#######bb#...", "..############..", "################", "................"],
}


def outlaw(name, hat, hat_color, band, skin, hair, coat, bandana=None, beard=False, long_hair=False):
    image = Image.new("RGBA", (20, 22), (0, 0, 0, 0))
    put = image.putpixel

    def box(x0, y0, x1, y1, color):
        for yy in range(y0, y1 + 1):
            for xx in range(x0, x1 + 1):
                put((xx, yy), rgb(color) + (255,))

    if long_hair:
        box(4, 7, 15, 17, hair)
    box(3, 18, 16, 21, coat)
    box(5, 17, 14, 17, coat)
    box(8, 15, 11, 18, skin)
    box(5, 7, 14, 15, skin)
    box(5, 7, 5, 10, hair)
    box(14, 7, 14, 10, hair)
    box(7, 9, 8, 9, hair)
    box(11, 9, 12, 9, hair)
    box(7, 10, 7, 11, INK)
    box(12, 10, 12, 11, INK)
    if bandana:
        box(5, 12, 14, 15, bandana)
        box(7, 16, 12, 16, bandana)
        box(9, 17, 10, 17, bandana)
    elif beard:
        box(5, 12, 14, 16, hair)
        box(8, 13, 11, 13, skin)
        box(7, 17, 12, 17, hair)
    else:
        box(8, 13, 11, 13, INK)
    for row, line in enumerate(HATS[hat]):
        for col, char in enumerate(line):
            if char != ".":
                put((col + 2, row + 2), rgb(band if char == "b" else hat_color) + (255,))

    solid = [[image.getpixel((x, y))[3] > 0 for x in range(20)] for y in range(22)]
    for y in range(22):
        for x in range(20):
            near = [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
            if not solid[y][x] and any(0 <= a < 20 and 0 <= b < 22 and solid[b][a] for a, b in near):
                put((x, y), rgb(INK) + (255,))
    save(image, f"outlaw-{name}", 12)


OUTLAWS = {
    "clem": ("stetson", "#7A4A2B", "#C5352B", "#E3A877", "#5A3423", "#35546B", "#C5352B"),
    "pearl": ("flower", "#5C2E54", "#F0AE3C", "#F0C49A", "#B5522B", "#8A2F3B", None, False, True),
    "nell": ("bonnet", "#E9D9B0", "#5F8F86", "#C98A5B", "#2F1E1A", "#5F8F86", None, False, True),
    "otis": ("bowler", "#3B3A40", "#8C8577", "#8A5636", "#2A1C18", "#6B5A3A", None, True),
    "june": ("stetson", "#D9B871", "#7A4A2B", "#F0C49A", "#E0A040", "#A8482F", None, False, True),
    "hank": ("sombrero", "#B98A45", "#C5352B", "#C98A5B", "#2A1C18", "#4B5A34", None, True),
    "wyatt": ("tophat", "#2F2B33", "#C5352B", "#E3A877", "#8C8577", "#2F2B33", None, True),
    "dot": ("stetson", "#2F5E6B", "#F0AE3C", "#8A5636", "#2A1C18", "#C98A2E", "#F4E2B8"),
}


def card_back():
    image = Image.new("RGB", (50, 70), rgb("#F4E2B8"))
    for y in range(3, 67):
        for x in range(3, 47):
            edge = x in (3, 46) or y in (3, 66)
            diamond = (abs((x % 10) - 4.5) + abs((y % 10) - 4.5))
            color = "#8F241F" if edge or diamond > 5 else "#C5352B" if diamond > 2 else "#F0AE3C"
            image.putpixel((x, y), rgb(color))
    save(image, "card-back", 6)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    felt("felt-tv", 288, 162, 5, 6.5)
    felt("felt-phone", 98, 211, 4, 6.0)
    card_back()
    for person, look in OUTLAWS.items():
        outlaw(person, *look)
