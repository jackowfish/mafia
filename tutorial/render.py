import subprocess
import tempfile
from pathlib import Path

from mix import mix
from PIL import ImageChops
from timing import captions, duration

here = Path(__file__).resolve().parent
video = here.parent / "public/video"

import saloon
from saloon import (
    Image,
    ImageDraw,
    brown,
    burst,
    cos,
    gold,
    horse,
    image,
    ink,
    lru_cache,
    milk,
    pi,
    pop,
    put,
    red,
    sin,
    star,
    step,
    table,
    teal,
    terra,
    write,
)


@lru_cache(None)
def screen(name):
    return Image.open(here / "screens" / (name + ".png")).convert("RGB")


def sky(style):
    return image(style + "-tv").resize((480, 270), 0).convert("RGB")


def actor(k, x, y, w, angle=0):
    put(f, "seat-" + str(k), x, y, w, angle)


def boots(x, y):
    for j in [0, 1]:
        a = x + j * 22
        d.polygon(
            [
                (a, y),
                (a + 16, y),
                (a + 15, y + 21),
                (a + 23, y + 24),
                (a + 24, y + 32),
                (a, y + 32),
            ],
            fill=ink,
        )
        d.rectangle((a + 3, y + 3, a + 12, y + 25), fill=terra)
        d.rectangle((a + 2, y + 23, a + 20, y + 28), fill=brown)
        d.line((a + 2, y + 7, a + 13, y + 7), gold, 3)
        star(d, a + 8, y + 16, 4, gold)


def finger(x, y, angle=0):
    hand = Image.new("RGBA", (80, 44))
    p = ImageDraw.Draw(hand)
    p.polygon(
        [
            (1, 8),
            (33, 8),
            (35, 3),
            (49, 3),
            (50, 11),
            (76, 11),
            (76, 21),
            (56, 22),
            (53, 36),
            (36, 36),
            (28, 32),
            (1, 32),
        ],
        fill=ink,
    )
    p.polygon(
        [
            (26, 14),
            (37, 14),
            (38, 7),
            (45, 7),
            (47, 14),
            (72, 14),
            (72, 18),
            (51, 19),
            (50, 32),
            (36, 32),
            (27, 26),
        ],
        fill="#e4a075",
    )
    p.rectangle((3, 11, 22, 29), fill="#397590")
    p.line((19, 11, 19, 29), milk, 4)
    p.line((41, 24, 53, 24), brown, 2)
    put(f, hand, x, y, 80, angle)


def phone(name, x, y, w, touch=None):
    im = screen(name)
    # Composite the game UI at delivery resolution.
    width = round(w * 3)
    height = round(width * im.height / im.width)
    xx = round(x * 3 - width / 2)
    yy = round(y * 3 - height / 2)
    out = full()
    pen = ImageDraw.Draw(out)
    pen.rounded_rectangle(
        (xx - 13, yy - 13, xx + width + 13, yy + height + 13),
        radius=20,
        fill=ink,
        outline=milk,
        width=5,
    )
    out.paste(im.resize((width, height), 1), (xx, yy))
    if touch:
        a, b, v = touch
        cx = xx + a * width / 390
        cy = yy + b * height / 844
        for r, col in [(12, teal), (18 + 36 * v, milk)]:
            pen.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col, width=7)
    return out


def full():
    return f.resize((1440, 810), 0)


def view(name, zoom=1, cx=720, cy=405):
    im = screen(name)
    w = round(1440 / zoom)
    h = round(810 / zoom)
    x = min(1440 - w, max(0, round(cx - w / 2)))
    y = min(810 - h, max(0, round(cy - h / 2)))
    return im.crop((x, y, x + w, y + h)).resize((1440, 810), 1)


@lru_cache(None)
def layer(name, box):
    im = screen(name).crop(box)
    diff = ImageChops.difference(im, screen(name + "-blank").crop(box))
    im.putalpha(diff.convert("L").point(lambda x: 255 if x else 0))
    return im


def posters(name, start):
    base = screen(name + "-blank").copy()
    for i, x in enumerate([358, 1082] if name == "trial" else [384]):
        im = layer(name, (x - 180, 140, x + 180, 615))
        if name == "trial":
            u = 1 - pop(start + 0.235 * i, 0.56)
            side = 1 if i else -1
            put(base, im, x + side * 470 * u, 377 - 390 * u, 360, -side * 23 * u)
        else:
            u = step(start, start + 1.17)
            put(
                base, im, x, 377 + 25 * sin(u * pi), 360, 17 * sin(4 * pi * u) * (1 - u)
            )
            if saloon.t > start + 0.17:
                tag = Image.new("RGBA", (280, 93), red)
                pen = ImageDraw.Draw(tag)
                pen.rectangle((5, 5, 274, 87), outline=milk, width=5)
                write(pen, (140, 46), "Hanged", 69, milk)
                put(base, tag, x, 453, 300 * pop(start + 0.17, 0.28), 11)
    return base


def turn_cards():
    board = screen("reveal-blank").copy()
    for j, (x, y) in enumerate(
        [(301, 285), (720, 295), (1139, 285), (301, 630), (720, 620), (1139, 630)]
    ):
        start = 71.83 + [0, 0.15, 1.37, 0.32, 0.48, 0.65][j]
        v = step(start, start + 0.42)
        w = max(2, int(abs(cos(pi * v)) * 406))
        box = (x - 203, y - 165, x + 203, y + 165)
        if v < 0.5:
            card = image("card-back").resize((w, 315), 0)
        else:
            card = layer("reveal", box).resize((w, 330), 0)
        put(board, card, x, y, w)
    return board


def setup(im):
    global f, d
    f = saloon.frame = im
    d = saloon.d = ImageDraw.Draw(f)


def frame(t):
    saloon.t = t
    if t < 16.5:
        base = saloon.shot()
        push = step(13.38, 14.55)
        if push > 0.45:
            setup(base)
            tap = (186, 385, step(14.08, 14.48)) if 14.08 < t < 14.5 else None
            return phone(
                "peek" if t > 14.27 else "down",
                201 + 141 * push,
                212 - 83 * push,
                44 + 71 * push,
                tap,
            )
        return base.resize((1440, 810), 0)
    bob = sin(t * 4) * 3
    stage = "dusk" if t < 31 or 46 < t < 69 else "moon" if t < 37 else "day"
    setup(sky(stage))
    if t < 23:
        u = step(16.5, 17.25)
        look = step(20.25, 21.23)
        back = step(21.85, 22.95)
        for j, k in enumerate([6, 2, 0, 1, 7, 4]):
            if k in (0, 1):
                continue
            actor(k, 45 + 78 * j + (j - 2) * 340 * (1 - back), 181 + 2 * sin(t + j), 88)
        actor(0, 114 + 87 * back, 146 + bob + 31 * back, 236 - 139 * back, -7 * look)
        actor(
            1,
            581 - 171 * look - 131 * back,
            151 + bob + 29 * back,
            170 - 80 * back,
            15 * look * (1 - back),
        )
        table()
        if t < 22.9:
            touch = (254, 411, 0.2) if 18.15 < t < 20.22 else None
            return phone(
                "peek" if t < 20.22 else "down",
                342 - 70 * u + 330 * back,
                129,
                115 - 10 * u,
                touch,
            )
    elif t < 31:
        u = step(23, 23.58)
        reach = step(25.7, 26.31)
        reject = step(28.63, 29.24)
        put(f, "card-back", 212 - 130 * step(24.85, 25.46), 169, 72, 15)
        actor(0, 201 - 82 * u, 178 - 34 * u + bob, 97 + 127 * u, 5 * reach)
        actor(
            1,
            279 + 85 * u + 15 * reject,
            178 - 32 * u - bob,
            90 + 133 * u,
            -10 * reject,
        )
        if t < 25.4:
            for j, k in enumerate([6, 2, 7, 4]):
                actor(
                    k, [45, 123, 357, 435][j] + (-1 if j < 2 else 1) * 230 * u, 181, 88
                )
        if reach > 0:
            # A proffered hand, pointedly left hanging.
            finger(140 + 76 * reach, 199 - 31 * reach + 19 * reject, 14 - 27 * reject)
        table()
        write(
            d,
            (354, 37),
            "?" if reject < 0.1 else "...",
            int(1 + 48 * pop(27.91)),
            milk,
            3,
        )
        if t > 30:
            fade = step(30, 31)
            setup(Image.blend(f, sky("moon"), fade))
    elif t < 39:
        dawn = step(36.26, 37.42)
        if dawn:
            setup(Image.blend(f, sky("day"), dawn))
        put(
            f,
            "badge",
            242,
            345 - 270 * step(31, 32.2) - 210 * dawn,
            109,
            45 * (1 - step(31, 32.2)),
        )
        zoom = step(33, 33.84)
        for j, k in enumerate([6, 2, 0, 1, 7, 4]):
            x = 45 + j * 78 + (j - 3) * 63 * zoom
            sleep = step(31.8 + 0.09 * j, 32.4 + 0.09 * j) - step(36.26, 37.28)
            if k == 0:
                sleep -= step(33.1, 33.52) - step(35.76, 36.17)
            drop = step(36.75, 37.18) if k == 7 else 0
            if k == 7:
                d.rounded_rectangle(
                    (x - 42, 143, x + 42, 242),
                    radius=4,
                    fill=brown,
                    outline=ink,
                    width=4,
                )
                d.rectangle((x - 29, 150, x + 28, 161), fill=terra)
            actor(
                k,
                x,
                180 + 32 * sleep + 140 * drop - 19 * zoom,
                96 + 43 * zoom,
                14 * sleep,
            )
        if 34.2 < t < 36.2:
            a = step(34.2, 34.64) - step(35.63, 36.16)
            finger(146 + 61 * a, 184 - 31 * a)
            for j in range(6):
                if t > 34.51 + 0.1 * j and t < 35.92:
                    x = 251 + 17 * j
                    d.rectangle((x, 144, x + 9, 151), fill=red)
        table()
        if t >= 36.97:
            boots(337, 319 - 105 * pop(36.97))

    elif t < 46.15:
        u = step(39, 40.4)
        actor(0, 101 - 16 * u, 154 + bob, 181, 3)
        actor(1, 360 + 39 * u, 154 - 3 * sin(t * 7), 185, 9 + 3 * sin(t * 9))
        table()
        if t < 41.1:
            write(d, (200, 62), "?", int(2 + 50 * pop(39.78)), milk, 3)
        if 40.95 < t < 45.18:
            a = step(40.95, 41.73)
            k = "pick0" if t < 42.68 else "pick1" if t < 43.51 else "pick2"
            touch = None
            for when, x, y in [(42.64, 103, 424), (43.47, 287, 424), (44.4, 197, 610)]:
                if 0 < t - when < 0.45:
                    touch = (x, y, (t - when) / 0.45)
            return phone(k, 240, 435 - 280 * a + 360 * step(44.55, 45.18), 148, touch)
    elif t < 48.2:
        if t < 47.08:
            return posters("trial", 46.15)
        return view("trial", 1 + 0.07 * step(47.08, 48.2))
    elif t < 52:
        a = step(48.22, 49.28)
        actor(1, 130 + 53 * a, 145 + 4 * sin(t * 10), 253, 12 * a)
        actor(0, 371 + 41 * a, 158 + 2 * sin(t * 4), 215, -5)
        table()
        write(d, (287, 52), "?", int(2 + 56 * pop(49.28)), milk, 3)
    elif t < 56:
        a = step(52.75, 53.55)
        b = step(53.88, 54.8)
        actor(0, 239 - 173 * a - 137 * b, 144 + bob, 277 - 108 * a, -6 * a)
        if t > 52.4 and t < 54.35:
            finger(277 - 116 * a - 140 * b, 188 - 22 * a, 15)
        actor(3, 654 - 270 * b, 171 + bob, 160, 6 * sin(5 * t))
        h = horse(1 - a)
        if t > 54.35:
            h = h.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        put(
            f,
            h,
            582 - 261 * a - 166 * b,
            136,
            269 * max(0.035, abs(cos(pi * step(54.12, 54.59)))),
        )
        table()
    elif t < 60.25:
        a = step(56, 56.44)
        actor(0, -85 + 148 * a, 172 + bob, 170, 3)
        put(f, horse(0), 246, 132, 293)
        actor(3, 397, 171 + bob, 154, -4)
        if 57.33 < t < 58.4:
            x = 110 + 43 * step(57.33, 57.85) - 41 * step(58.12, 58.63)
            y = 127 + 4 * sin(16 * t)
            d.polygon(
                [(x - 65, y - 11), (x - 24, y - 4), (x, y + 7), (x - 56, y + 12)],
                fill="#fc802d",
                outline=ink,
                width=3,
            )
            for j in range(3):
                d.line((x - 55, y, x - 81, y - 24 + j * 19), fill="#83dd61", width=6)
            if t < 58.28:
                finger(x - 67, y + 33, 23)
        table()
    elif t < 64:
        actor(4, 246, 140 + 6 * sin(8 * t), 227, 8 * sin(t * 6))
        actor(1, 37, 179, 160, 6)
        actor(6, 441, 179, 155, -6)
        finger(335, 154 + 13 * sin(11 * t), 15 + 37 * sin(8 * t))
        table()
        for j in range(3):
            star(d, 126 + 26 * j, 46 - 9 * j, 5 + 4 * sin(t * 10 + j), gold)
    elif t < 68.45:
        n = int(t > 65.25) + int(t > 66.21)
        base = view("vote" + str(n), 1 + 0.055 * step(64, 67.95), 720, 382)
        setup(base.resize((480, 270), 0))
        for j, a in enumerate([64.82, 65.78, 66.94]):
            if a < t < a + 0.53:
                u = step(a, a + 0.43)
                put(
                    f,
                    "chip",
                    244 + (31 + 15 * j) * u,
                    300 - 282 * u,
                    41 - 28 * u,
                    270 * u,
                )
                burst(275 + j * 15, 18, a + 0.4, gold)
                return full()
        return base
    elif t < 70.13:
        return posters("hang", 68.45)
    elif t < 71.75:
        setup(screen("town").resize((480, 270), 0))
        for j in range(8):
            burst(53 + j * 55, 54 + j % 2 * 112, 70.16 + 0.08 * j, gold)
    elif t < 74.85:
        return turn_cards()
    else:
        put(f, horse(0), 313 - 30 * step(74.85, 75.55), 136, 301)
        actor(3, 84, 163 + bob, 170, -9 * step(75.6, 76.38))
        hat = image("seat-0").crop((0, 0, 68, 23))
        put(f, hat, 187, 10 + 41 * pop(74.85), 126, 9)
        table()
        a = pop(75.44)
        if a > 0:
            sign = Image.new("RGBA", (145, 60), ink)
            draw = ImageDraw.Draw(sign)
            draw.rectangle((3, 3, 141, 56), outline=gold, width=3)
            write(draw, (72, 30), "FOR SALE", 36, milk)
            put(f, sign, 306, 151, 148 * a, 7)
            burst(313, 142, 75.59, gold)
        if t > 77.67:
            setup(Image.blend(f, Image.new("RGB", (480, 270), ink), step(77.67, 78)))
    return full()


def render():
    video.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        sound = Path(tmp) / "mix.wav"
        mix(sound)
        cmd = [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            "1440x810",
            "-r",
            "30",
            "-i",
            "-",
            "-i",
            sound,
            "-vf",
            "scale=1280:720:flags=lanczos",
            "-pix_fmt",
            "yuv420p",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "20",
            "-maxrate",
            "1320k",
            "-bufsize",
            "1700k",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            "-movflags",
            "+faststart",
            video / "tutorial.mp4",
        ]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
            for i in range(duration * 30):
                proc.stdin.write(frame(i / 30).tobytes())
        assert proc.returncode == 0
    frame(5.15).resize((1280, 720), 1).save(video / "tutorial.jpg", quality=92)
    (video / "tutorial.vtt").write_text("".join(captions()))


if __name__ == "__main__":
    render()
