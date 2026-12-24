"""The horse sale. Render at 480x270 and scale pixel edges at the end."""

import math
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

art = Path(__file__).resolve().parents[1] / "public/art"
ink = "#1b1329"
brown = "#693034"
terra = "#bc572e"
sun = "#ffa64b"
gold = "#ffce58"
milk = "#fff1cb"
teal = "#57ddcf"
red = "#e83531"
sin = math.sin
cos = math.cos
pi = math.pi
t = 0.0  # Seconds on the shared animation timeline.


def step(a, b):
    u = min(1, max(0, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def pop(a, d=0.43):
    u = min(1, max(0, (t - a) / d)) - 1
    return 1 + 2.7 * u**3 + 1.7 * u * u


@lru_cache(None)
def image(name):
    return Image.open(art / (name + ".png")).convert("RGBA")


@lru_cache(None)
def font(n):
    return ImageFont.truetype(str(art / "jersey.ttf"), n)


def write(d, xy, text, size, color, stroke=0):
    if size < 4:
        return
    f = font(size)
    a, b, r, v = f.getbbox(text)
    d.text(
        (xy[0] - (a + r) / 2, xy[1] - (b + v) / 2),
        text,
        font=f,
        fill=color,
        stroke_width=stroke,
        stroke_fill=ink,
    )


def put(target, im, x, y, w, angle=0):
    if w < 1:
        return
    if isinstance(im, str):
        im = image(im)
    h = round(w * im.height / im.width)
    im = im.resize((round(w), max(h, 1)), 0)
    if angle:
        im = im.rotate(round(angle), expand=True)
    target.paste(im, (round(x - im.width / 2), round(y - im.height / 2)), im)


def star(d, x, y, r, c=milk):
    if r < 1:
        return
    d.polygon(
        [
            (
                round(x + cos(k * pi / 4) * r * (0.27 if k % 2 else 1)),
                round(y + sin(k * pi / 4) * r * (0.27 if k % 2 else 1)),
            )
            for k in range(8)
        ],
        fill=c,
    )


def burst(x, y, a, c):
    u = (t - a) / 0.55
    if 0 <= u < 1:
        for j in range(15):
            phi = j * 2 * pi / 15
            r = (34 + 9 * (j % 4)) * (1 - (1 - u) ** 3)
            star(
                d,
                x + cos(phi) * r,
                y + sin(phi) * r + 22 * u * u,
                (1 - u) * 8,
                c if j % 2 else milk,
            )


def horse(move):
    h = Image.new("RGBA", (211, 156))
    pen = ImageDraw.Draw(h)

    def poly(points, c, line=ink):
        pen.polygon(points, fill=c)
        if line:
            pen.line(points + [points[0]], fill=line, width=4, joint="curve")

    # Tail, far legs, barrel, near legs. Stagger diagonal pairs.
    tip = 195 + round(8 * sin(6 * t))
    poly(
        [
            (159, 65),
            (179, 69),
            (188, 86),
            (tip, 120),
            (tip - 14, 113),
            (tip - 21, 122),
            (170, 86),
            (154, 79),
        ],
        brown,
    )
    for j, k in enumerate([0, 1, 1, 0]):
        x = (63 if k == 0 else 142) + (-7 if j < 2 else 5)
        phase = t * 13 + pi * (j % 2)
        toe = x + round(15 * move * sin(phase))
        knee = x + round((toe - x) * 0.44 + (-4 if k else 4))
        y = 146 - round(10 * max(cos(phase), 0) * move)
        for thick, c in [(17, ink), (10, brown if j < 2 else terra)]:
            pen.line([(x, 87), (knee, 118), (toe, y - 5)], fill=c, width=thick)
        pen.rectangle((toe - 11, y - 8, toe + 7, y), fill=ink)
        if j == 1:
            poly(
                [
                    (45, 77),
                    (70, 63),
                    (150, 61),
                    (167, 67),
                    (174, 80),
                    (166, 100),
                    (151, 108),
                    (117, 106),
                    (95, 111),
                    (63, 106),
                    (48, 93),
                ],
                terra,
            )
            pen.polygon(
                [(75, 104), (144, 102), (164, 93), (156, 104), (93, 109)],
                fill="#90412e",
            )
            pen.rectangle((141, 68, 155, 72), fill=sun)
    # Blanket, saddle horn and stirrup.
    poly([(80, 59), (137, 59), (137, 87), (114, 97), (82, 87)], teal)
    pen.line([(85, 82), (114, 91), (133, 82)], fill="#206275", width=4)
    poly(
        [
            (78, 60),
            (82, 47),
            (90, 47),
            (89, 54),
            (119, 56),
            (133, 46),
            (140, 52),
            (134, 66),
            (91, 68),
        ],
        brown,
    )
    pen.line([(110, 65), (110, 83)], fill=ink, width=6)
    pen.rectangle((105, 80, 116, 90), fill=ink, outline=gold, width=3)
    poly([(38, 39), (59, 18), (70, 26), (80, 46), (90, 67), (72, 87), (46, 91)], terra)
    poly(
        [
            (51, 20),
            (63, 12),
            (76, 18),
            (87, 38),
            (88, 48),
            (94, 54),
            (81, 52),
            (72, 37),
            (68, 41),
            (58, 26),
        ],
        brown,
    )
    # Articulate the head around the bridle.
    head = Image.new("RGBA", (80, 88))
    old = pen
    pen = ImageDraw.Draw(head)
    poly(
        [
            (14, 7),
            (32, 17),
            (48, 17),
            (60, 5),
            (59, 25),
            (65, 37),
            (55, 55),
            (32, 73),
            (10, 66),
            (8, 52),
            (19, 28),
        ],
        terra,
    )
    pen.polygon([(21, 26), (31, 22), (25, 44), (18, 49), (11, 46)], fill=milk)
    poly(
        [(6, 48), (15, 45), (33, 48), (39, 64), (31, 75), (14, 75), (4, 66)], "#ffbb77"
    )
    pen.rectangle((10, 56, 15, 61), fill=ink)
    if 57.3 < t < 58.15:
        pen.ellipse((10, 63, 34, 80), fill=ink)
        pen.ellipse((14, 71, 27, 78), fill=red)
    pen.line([(18, 68), (29, 67), (33, 64)], fill=ink, width=3)
    blink = any(
        0 < t - a < 0.13 for a in (6.78, 9.26, 9.56, 10.68, 53.74, 54.24, 58.18, 76.71)
    )
    pen.rectangle((34, 30, 44, 32 if blink else 43), fill=ink)
    if not blink:
        pen.rectangle((35, 31, 38, 35), fill=milk)
    pen.line([(45, 21), (52, 48), (36, 61)], fill=ink, width=5)
    pen.rectangle((47, 44, 55, 52), fill=gold, outline=ink, width=2)
    pen = old
    put(h, head, 40, 46 + 3 * sin(t * 5), 80, 5 * sin(t * 3) + 14 * step(8.7, 9.2))
    pen.arc((31, 25, 85, 96), 10, 165, fill=ink, width=3)
    return h


def poster():
    im = Image.new("RGBA", (116, 132), ink)
    p = ImageDraw.Draw(im)
    p.rectangle((2, 2, 113, 129), outline=gold, width=2)
    put(im, "bust-0", 58, 53, 104)
    write(p, (58, 113), "Clem", 29, gold)
    return im


def table():
    # Three depths of fence and bar planks.
    for y, c in [
        (219, ink),
        (223, sun),
        (226, terra),
        (236, brown),
        (239, ink),
        (242, "#733233"),
        (252, "#512338"),
    ]:
        d.rectangle((0, y, 480, 270), fill=c)
    for i in range(18):
        x = (i * 71 + 13) % 479
        y = 228 + i % 7
        d.line((x, y, x + 13 + i % 16, y), fill=brown, width=1)
    for i in range(6):
        x = i * 94
        d.line((x, 222, x + 5, 237), fill=ink, width=2)
        d.rectangle((x + 6, 245, x + 9, 248), fill="#321c2e")


def shot():
    global frame, d
    zoom = 1.01 + 0.24 * step(0.1, 2.3) - 0.24 * step(3.35, 4.2) + 0.17 * step(5.6, 7.6)
    bg = image("day-tv").resize((round(480 * zoom), round(270 * zoom)), 0)
    pan = round((bg.width - 480) * (0.48 + 0.18 * sin(t)))
    frame = bg.crop((pan, 0, pan + 480, 270)).convert("RGB")
    d = ImageDraw.Draw(frame)
    for j in range(23):
        x = (71 * j + t * (9 + j % 7)) % 480
        y = 60 + ((j * 43) % 142) + 8 * sin(j + 3 * t)
        d.rectangle((x, y, x + 2, y + 1), fill=gold)
    if t < 11.8:
        # Close up on the scarf, then let the portrait hit at the name.
        closing = step(0.28, 2.04)
        spread = step(3.28, 4.38)
        for j, k in enumerate([2, 1, 7, 3]):
            side = -1 if j < 2 else 1
            x = 240 + side * ((123 + 98 * (j % 2)) + closing * 75 + spread * 280)
            put(frame, "seat-" + str(k), x, 185 + 4 * sin(4 * t + j), 126, 5 * side)
        if t < 2.2:
            put(
                frame,
                "seat-0",
                240,
                150 - 17 * closing,
                171 + 115 * closing,
                2 * sin(3 * t),
            )
            star(d, 208, 183, 10 * max(0, sin(10 * t)) if t > 1.15 else 0)
        else:
            a = pop(2.2, 0.56)
            if t < 2.3:
                put(frame, "seat-0", 240, 133 + 235 * step(2.2, 2.3), 286)
            depart = step(5.2, 6.2)
            x = 240 - 146 * spread - 220 * depart
            put(
                frame,
                poster(),
                x - 320 * (1 - a),
                125 - 180 * (1 - a) + 2 * sin(4 * t),
                155 - 40 * spread,
                23 * (1 - a)
                - 5 * sin((t - 2.2) * 14) * max(0, 1 - (t - 2.2) / 0.65)
                + 6 * spread,
            )
            burst(x, 90, 2.45, gold)
        move = step(3.45, 5.4)
        focus = step(5.6, 7.25)
        reveal = step(8.52, 9.2)
        x = 627 - 300 * move - 82 * focus + 72 * reveal
        y = 148 - 11 * focus + sin(t * 13) * 3 * (1 - move)
        w = 224 + 72 * focus
        if t > 3.4:
            d.ellipse((x - w * 0.41, 212, x + w * 0.45, 225), fill=ink)
            put(frame, horse(1 - step(4.72, 5.49)), x, y, w)
        # Payment comes from the storyteller's side of the counter.
        for j in range(3):
            u = step(4.05 + j * 0.15, 4.77 + j * 0.15)
            if 0 < u < 1:
                put(
                    frame,
                    "chip",
                    481 - 371 * u,
                    231 - 147 * sin(u * pi) - j * 5,
                    32 - 7 * u,
                    720 * u,
                )
            burst(110, 225, 4.77 + 0.15 * j, gold)
        if t > 7.2:
            q = pop(7.24, 0.56)
            put(
                frame,
                "seat-3",
                -90 + 172 * q,
                179 + 2 * sin(5 * t),
                151,
                -5 + 8 * step(8.8, 9.15),
            )
        if t > 9.04:
            # Branded saddle blanket and matching hat.
            q = pop(9.04, 0.325)
            tag = Image.new("RGBA", (111, 54), ink)
            td = ImageDraw.Draw(tag)
            td.rectangle((2, 2, 108, 51), outline=gold, width=2)
            write(td, (55, 14), "Property of", 17, milk)
            write(td, (55, 35), "Otis", 30, gold)
            put(frame, tag, x + 17, 141, 116 * q, -7)
            burst(x + 17, 141, 9.25, gold)
            write(d, (83, 66), "Otis", int(1 + 35 * q), gold, 3)
        table()
        for j in range(3):
            if t >= 4.77 + 0.15 * j:
                put(frame, "chip", 110 - 190 * step(5.2, 6.2), 222 - j * 6, 22)
    if t >= 11.1:
        # The deck sweeps right through the lens, revealing the table at dusk.
        wipe = step(11.1, 11.8)
        end = round(480 * wipe)
        frame.paste(
            image("dusk-tv").resize((480, 270), 0).crop((0, 0, end, 270)), (0, 0)
        )
        if wipe < 1:
            put(frame, "card-back", end - 105 + 205 * wipe, 135, 253, -12)
    if t >= 11.8:
        push = step(13.38, 14.55)
        for j, k in enumerate([6, 2, 0, 1, 7, 4]):
            xx = 45 + j * 78 + (j - 2) * 410 * push - 87 * push
            put(
                frame,
                "seat-" + str(k),
                xx,
                151 + 3 * sin(t * 4 + j) - 7 * push,
                92 + 144 * push,
            )
        table()
        put(frame, "badge", 245, 39 - 118 * push, 67, -12 * sin(t * 3))
        for j in (0, 1, 3, 4, 5, 2):
            u = step(12.1 + 0.09 * j, 12.48 + 0.09 * j)
            xx = 45 + j * 78 + (j - 2) * 410 * push
            x = 241 + (xx - 241) * u
            y = 33 + 179 * u - 47 * sin(pi * u)
            w = 55 + 13 * (1 - u)
            if j == 2:
                x += 141 * push
                y -= 86 * push
                w += 72 * push
                if push > 0.45:
                    continue
            put(frame, "card-back", x, y, w, 17 * (1 - u) - 21 * sin(2 * pi * u))
    return frame
