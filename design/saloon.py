"""Original Paper backgrounds, badges and portraits. Run with Pillow and numpy."""

import math

import numpy as np
from make_art import OUT, rgb, save
from PIL import Image, ImageDraw


def paint(w, h, night):
    y, x = np.mgrid[:h, :w] / h
    u, v = x - w / h * 0.49, y - 0.47
    for cx, cy, s in [
        (-0.38, 0.21, 5),
        (0.43, -0.24, -6),
        (0, 0, 4),
        (-0.53, -0.35, -5),
    ]:
        a, b = u - cx, v - cy
        t = s * np.exp(-9 * (a * a + b * b))
        u, v = cx + a * np.cos(t) - b * np.sin(t), cy + a * np.sin(t) + b * np.cos(t)
    for i in [4, 9, 17, 32, 71]:
        u, v = u + 0.95 * np.sin(i * v + 0.5) / i, v + 1.2 * np.sin(i * u + 2) / i
    f = (
        0.5
        + 0.31 * np.sin(14 * u + 8 * v)
        + 0.14 * np.cos(31 * v)
        + 0.06 * np.sin(88 * u)
    )
    f += np.random.default_rng(8).normal(0, 0.015, f.shape)
    if night:
        f = 0.4 * f + 0.98 * y
        colors = ["191631", "392259", "783675", "c44765", "ff6547", "ffad4b", "ffe286"]
    else:
        f -= 0.23 * ((x - w / h / 2) ** 2 + (y - 0.5) ** 2)
        colors = ["082e35", "0d4747", "105853", "196c60", "218672", "43a889"]
    pal = np.array([rgb("#" + c) for c in colors])
    return Image.fromarray(
        np.stack(
            [np.interp(f, np.linspace(0, 1, len(p)), p) for p in pal.T], axis=-1
        ).astype("uint8")
    )


def street(w, h, phase="dusk"):
    im = paint(w, h, True)
    d = ImageDraw.Draw(im)
    mid = w // 2
    sun = h * 2 // 5
    r = h // 4
    if phase != "dusk":
        pal = {
            "moon": ["#0e1230", "#21346c", "#4072a6"],
            "day": ["#126788", "#48b4bb", "#ffcb75"],
        }[phase]
        pixels = np.asarray(im).astype(float)
        tone = (pixels[:, :, 0] + pixels[:, :, 1]) / 495
        im = Image.fromarray(
            np.stack(
                [
                    np.interp(tone, [0, 0.55, 1], p)
                    for p in np.array(list(map(rgb, pal))).T
                ],
                axis=-1,
            ).astype("uint8")
        )
        d = ImageDraw.Draw(im)
    if phase == "moon":
        rng = np.random.default_rng(63)
        for x, y in rng.integers([0, 0], [w, int(h * 0.6)], (120, 2)):
            d.point((x, y), "#f3efcb")
            if x % 5 == 0:
                d.line((x - 1, y, x + 1, y), "#fff7c4")
                d.line((x, y - 1, x, y + 1), "#fff7c4")
        d.ellipse((mid - r, sun - r, mid + r, sun + r), "#d1f0fe")
        for x, y, t in [
            (-0.58, -0.42, 0.13),
            (-0.57, -0.14, 0.07),
            (0.64, -0.25, 0.14),
            (0.55, 0.56, 0.1),
            (-0.2, 0.76, 0.08),
        ]:
            d.ellipse(
                (
                    mid + (x - t) * r,
                    sun + (y - t) * r,
                    mid + (x + t) * r,
                    sun + (y + t) * r,
                ),
                "#aad8ee",
            )
    else:
        d.ellipse((mid - r, sun - r, mid + r, sun + r), "#ffda6a")
        for y in range(sun + 9, sun + r, 6):
            dx = int(math.sqrt(r * r - (sun - y) ** 2))
            d.rectangle((mid - dx, y, mid + dx, y + 1), "#ff9050")
    for x in range(w):
        top = int(h * (0.66 + 0.035 * math.sin(x * 0.1) + 0.015 * math.cos(0.25 * x)))
        d.line((x, top, x, h), "#9e384e")
    ink = "#241831"
    for side in [0, 1]:
        if side:
            im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            d = ImageDraw.Draw(im)
        m = min(w // 5, 58)
        for x, y, b in [
            (m + 1, h * 0.52, 20),
            (m + 24, h * 0.62, 13),
            (0, h * (0.31 if side else 0.38), m),
        ]:
            y = int(y)
            d.rectangle((x, y, x + b, h), ink)
            d.rectangle((x - 2, y - 2, x + b + 2, y + 1), ink)
            d.rectangle((x + 4, y - 6, x + b - 4, y), ink)
            d.rectangle((x + 1, y + 3, x + b - 2, y + 4), "#6b3247")
            for j in range(x + 4, x + b - 4, 9):
                for k in [y + 9, y + 31]:
                    d.rectangle((j, k, j + 4, k + 9), "#a24142")
                    d.rectangle((j, k + 2, j + 3, k + 7), "#ffb74a")
                    d.line((j, k + 4, j + 4, k + 4), ink)
            d.rectangle((x - 2, y + 21, x + b + 4, y + 23), "#572439")
            d.rectangle((x + b + 2, y + 24, x + b + 3, h), ink)
        if m > 40:
            d.rectangle((3, y - 15, m - 4, y - 2), ink)
            d.rectangle((4, y - 14, m - 5, y - 3), "#a74b37", outline="#ffb54d")
            d.rectangle((m + 9, y - 3, m + 10, h), ink)
            d.line((m + 4, y, m + 15, y), ink, 2)
            for j in range(80):
                d.point((m + 10 + j, y + int(9 * math.sin(j * 0.04))), ink)
    d.rectangle((0, h * 0.76, w, h), ink)
    return im


# Parts are independent of roles and can be mixed for new seats.
HATS = {
    "stetson": ("#79362b", "#bf6031", "#f03b2a"),
    "plume": ("#502461", "#964784", "#ffae26"),
    "bonnet": ("#ba8550", "#ffe6b2", "#299781"),
    "bowler": ("#242239", "#484164", "#c69965"),
    "straw": ("#bd7131", "#ffcc67", "#933425"),
    "topper": ("#211c37", "#473e5e", "#fb4947"),
    "teal": ("#165067", "#23939a", "#ffae26"),
    "sombrero": ("#bf7327", "#ffda78", "#ea3839"),
}
HAIR = {
    "copper": ("#903035", "#ed5c31"),
    "brown": ("#462334", "#7c3936"),
    "blond": ("#ae502a", "#ffc14a"),
    "silver": ("#615369", "#ded4bb"),
    "black": ("#24142c", "#4f2b37"),
}
SKIN = {
    "sand": ("#c56147", "#ffb978"),
    "sienna": ("#9a492e", "#e99354"),
    "umber": ("#71362e", "#b86a3e"),
    "tan": ("#9f493b", "#e0864f"),
}
COATS = {
    "wine": ("#612152", "#b64167"),
    "blue": ("#193653", "#387698"),
    "jade": ("#135761", "#26a48a"),
    "oak": ("#753832", "#c98042"),
    "scarlet": ("#8f203b", "#f54d45"),
    "black": ("#241936", "#454065"),
    "amber": ("#b24e26", "#ffb13e"),
}
# Each preset describes appearance only. Any seat can use any combination.
CAST = {
    "clem": (
        "stetson",
        "brown",
        "sienna",
        "blue",
        "mask",
        "square",
        "narrow",
        "angry",
        "frown",
        "short",
        "broad",
        "adult",
    ),
    "pearl": (
        "plume",
        "copper",
        "sand",
        "wine",
        "pearls",
        "point",
        "side",
        "arched",
        "smirk",
        "waves",
        "slim",
        "adult",
    ),
    "nell": (
        "bonnet",
        "black",
        "tan",
        "jade",
        "ribbon",
        "round",
        "glasses",
        "raised",
        "smile",
        "bob",
        "broad",
        "elder",
    ),
    "otis": (
        "bowler",
        "black",
        "umber",
        "oak",
        "beard",
        "square",
        "droop",
        "low",
        "flat",
        "short",
        "broad",
        "adult",
    ),
    "june": (
        "straw",
        "blond",
        "sand",
        "scarlet",
        "freckles",
        "round",
        "wide",
        "raised",
        "grin",
        "braids",
        "slim",
        "young",
    ),
    "wyatt": (
        "topper",
        "silver",
        "sienna",
        "black",
        "beard",
        "point",
        "narrow",
        "low",
        "flat",
        "bob",
        "slim",
        "elder",
    ),
    "dot": (
        "teal",
        "black",
        "umber",
        "amber",
        "kerchief",
        "round",
        "wide",
        "arched",
        "smile",
        "curls",
        "slim",
        "young",
    ),
    "hank": (
        "sombrero",
        "brown",
        "tan",
        "jade",
        "mustache",
        "square",
        "side",
        "raised",
        "grin",
        "short",
        "broad",
        "elder",
    ),
}


def portrait(
    hat_style,
    hair,
    skin,
    coat_style,
    accessory,
    jaw,
    eyes,
    brows,
    mouth,
    cut,
    build,
    age,
    *,
    icon=False,
):
    root, tip = HAIR[hair]
    shade, face = SKIN[skin]
    im = Image.new("RGBA", (68, 60))
    d = ImageDraw.Draw(im)
    ink = "#27162b"

    def poly(c, *p):
        d.polygon(list(zip(p[::2], p[1::2])), fill=c)

    def box(c, *p):
        d.rectangle(p, c)

    for i in range(48):
        a = i * math.pi / 24
        poly(
            (
                ["#3dcacb", "#72ebcf"]
                if cut in ("bob", "waves", "braids")
                else ["#ffb52f", "#ffdf65"]
            )[i % 2],
            34,
            32,
            34 + 80 * math.cos(a),
            32 + 80 * math.sin(a),
            34 + 80 * math.cos(a + 0.14),
            32 + 80 * math.sin(a + 0.14),
        )
    for x, y in [(6, 8), (58, 40), (12, 33), (53, 4), (5, 46)]:
        box("#fffbe1", x, y - 2, x, y + 2)
        box("#fffbe1", x - 2, y, x + 2, y)
    if icon:
        d.rectangle((0, 0, 67, 59), (0, 0, 0, 0))
    coat, light = COATS[coat_style]
    pad = 0 if build == "broad" else 8
    poly(ink, pad, 60, pad + 5, 50, 25, 44, 44, 44, 62 - pad, 50, 67 - pad, 60)
    poly(coat, pad + 3, 60, pad + 7, 52, 25, 46, 44, 46, 60 - pad, 52, 64 - pad, 60)
    poly(light, pad + 5, 59, pad + 8, 53, 23, 48, 29, 60)
    poly(light, 41, 60, 48, 49, 59 - pad, 53, 62 - pad, 60)
    for x in (11, 47):
        if cut == "waves":
            box(ink, x, 20, x + 10, 53)
            box(root, x + 1, 22, x + 9, 51)
            for i in (30, 38, 46):
                poly(tip, x + 1, i, x + 9, i - 4, x + 6, i + 1, x + 2, i + 4)
        if cut == "bob":
            d.rounded_rectangle((x - 1, 20, x + 10, 47), 5, root, ink, 2)
            box(tip, x + 1, 27, x + 3, 41)
        if cut == "braids":
            for j in range(5):
                u = x + (j % 2) * 3
                y = 21 + j * 7
                d.rounded_rectangle((u - 1, y, u + 7, y + 9), 3, root, ink)
                poly(tip, u, y + 3, u + 6, y + 1, u + 5, y + 5, u + 1, y + 7)
            box("#e72a3a", x + 1, 52, x + 6, 54)
        if cut == "curls":
            for j in range(3):
                u = x + 3 * (j % 2)
                y = 21 + j * 8
                d.ellipse((u - 2, y, u + 10, y + 12), tip, ink, 2)
                d.ellipse((u, y + 4, u + 6, y + 10), root)
    x0, x1, radius = {
        "round": (15, 52, 14),
        "square": (15, 52, 5),
        "point": (18, 49, 10),
    }[jaw]
    d.rounded_rectangle((x0, 17, x1, 50), radius, shade, ink, 2)
    d.rounded_rectangle((x0 + 3, 21, x1 - 5, 46), radius - 2, face)
    if jaw == "point":
        poly(shade, 21, 42, 46, 42, 34, 51)
        poly(face, 22, 41, 43, 41, 34, 48)
    for x in [22, 38]:
        if brows == "angry":
            poly(
                ink,
                x - 2,
                26 if x == 22 else 29,
                x + 9,
                29 if x == 22 else 26,
                x + 9,
                31,
                x - 2,
                31,
            )
        elif brows == "raised":
            d.line([(x - 1, 28), (x + 4, 26), (x + 8, 27)], root, 2)
        elif brows == "arched":
            d.line([(x - 2, 29), (x + 2, 26), (x + 8, 28)], root, 2)
        else:
            box(root, x - 1, 27, x + 8, 30)
        top, bot = {"narrow": (32, 34), "wide": (30, 37), "droop": (33, 36)}.get(
            eyes, (31, 35)
        )
        box("#fff5df", x, top, x + 7, bot)
        u = x + (0 if eyes == "side" else 3 if eyes == "narrow" else 2)
        box(ink, u, top, u + 4, bot + 1)
        if eyes == "wide":
            box("#fffbe1", u, top, u + 1, top + 1)
        if eyes == "glasses":
            d.ellipse((x - 3, 28, x + 10, 40), outline=ink, width=2)
            box(ink, 32, 32, 35, 33)
        if age == "elder":
            box(shade, x, 38, x + 5, 38)
            box("#e6c89a", x - 1, 27, x + 6, 28)
        if age == "young":
            box("#d57253", x, 39, x + 5, 40)
    box(shade, 32, 36, 34, 38)
    if mouth == "grin":
        poly(ink, 26, 41, 41, 41, 37, 46, 30, 46)
        box("#fffbe1", 29, 42, 38, 43)
    elif mouth == "smirk":
        poly("#991c39", 28, 42, 40, 40, 36, 44, 31, 44)
    elif mouth == "smile":
        d.line([(28, 41), (31, 44), (36, 44), (39, 41)], ink, 2)
    else:
        box(ink, 30, 42, 37, 43)
    if accessory == "freckles":
        for x in (20, 39):
            for u, v in [(0, 38), (3, 39), (6, 37)]:
                d.point((x + u, v), root)
    elif accessory == "pearls":
        for x in [16, 48, 26, 30, 34, 38]:
            y = 39 if x in [16, 48] else 50
            box("#ffbc42", x, y, x + 2, y + 3)
            box("#fff8c2", x, y, x + 1, y + 1)
    elif accessory == "ribbon":
        poly("#db2441", 25, 49, 34, 52, 43, 49, 43, 58, 34, 55, 25, 58)
    elif accessory in ("beard", "mustache"):
        if accessory == "beard":
            poly(root, 17, 35, 25, 44, 41, 44, 49, 35, 47, 48, 33, 57, 20, 49)
            poly(tip, 24, 46, 36, 49, 44, 45, 34, 54)
        poly(tip, 19, 45, 26, 39, 41, 39, 49, 45, 38, 44, 33, 42, 27, 45)
    elif accessory in ("kerchief", "mask"):
        poly(ink, 15, 37, 34, 39, 52, 36, 49, 49, 34, 59, 18, 48)
        poly(
            "#e92d36" if accessory == "mask" else "#ffefb1",
            17,
            39,
            34,
            41,
            49,
            38,
            47,
            47,
            34,
            56,
            19,
            47,
        )
        poly(
            "#8d1631" if accessory == "mask" else "#b58451",
            18,
            42,
            36,
            47,
            48,
            41,
            35,
            51,
        )
        box("#ff6141", 24, 41, 33, 42)
    hat, hi, band = HATS[hat_style]
    if hat_style == "bonnet":
        d.rounded_rectangle((11, 3, 56, 25), 10, "#fff0c8", ink, 2)
        poly("#d5b389", 13, 15, 30, 6, 21, 17, 52, 12, 54, 22, 13, 22)
        box(band, 13, 19, 54, 23)
        poly("#fff0c8", 11, 15, 3, 11, 4, 21, 10, 22, 4, 32, 12, 30)
        return im
    if hat_style in ("bowler", "topper", "sombrero"):
        if hat_style == "topper":
            box(ink, 16, 0, 52, 20)
            box(hat, 18, 2, 50, 19)
            box(hi, 20, 3, 24, 15)
        else:
            d.rounded_rectangle((17, 1, 51, 24), 11, hat, ink, 2)
            box(hi, 24, 6, 29, 13)
        margin = 1 if hat_style == "sombrero" else 9
        box(ink, margin, 18, 67 - margin, 25)
        box(hat, margin + 2, 20, 65 - margin, 23)
    else:
        poly(
            ink,
            4,
            15,
            17,
            18,
            21,
            4,
            28,
            2,
            36,
            5,
            44,
            2,
            49,
            5,
            52,
            17,
            64,
            13,
            62,
            21,
            50,
            26,
            19,
            26,
            7,
            22,
        )
        poly(
            hat,
            8,
            18,
            19,
            20,
            23,
            6,
            28,
            4,
            36,
            7,
            44,
            4,
            47,
            6,
            50,
            20,
            61,
            16,
            59,
            20,
            47,
            24,
            19,
            23,
        )
        poly(hi, 22, 14, 24, 6, 29, 5, 36, 8, 29, 9, 28, 14)
    box(band, 21, 15, 48, 18)
    poly(hi, 7, 17, 27, 20, 50, 19, 62, 15, 59, 18, 44, 22, 19, 21)
    if hat_style == "plume":
        poly("#fb4562", 41, 17, 44, 7, 47, 11, 54, 2, 55, 9, 48, 16)
        box("#fff295", 41, 15, 45, 18)
    return im


def main():
    OUT.mkdir(exist_ok=True)
    for phone, w, h, s in [("tv", 480, 270, 3), ("phone", 195, 422, 2)]:
        save(paint(w, h, False), "whorl-" + phone, s)
        for phase in ["dusk", "day", "moon"]:
            save(street(w, h, phase), phase + "-" + phone, s)
        lines = Image.new("RGBA", (w * s, h * s))
        for y in range(0, h * s, 3):
            ImageDraw.Draw(lines).line((0, y, w * s, y), (15, 8, 31, 22))
        lines.save(OUT / ("crt-" + phone + ".png"))
    for name, parts in CAST.items():
        save(portrait(*parts), "bust-" + name, 6)
        save(portrait(*parts, icon=True), "seat-" + name, 3)
    for phase in ("day", "dusk", "moon"):
        frame = street(195, 422, phase)
        fade = np.clip((np.arange(422) - 88) / 75, 0, 1)
        veil = Image.fromarray(
            np.repeat((fade * 255).astype("uint8")[:, None], 195, axis=1)
        )
        frame.paste("#241831", (0, 0, 195, 422), veil)
        save(frame, phase + "-controls", 2)
    glass = Image.new("RGBA", (40, 40))
    d = ImageDraw.Draw(glass)
    for flip in range(2):
        d.polygon(
            [(7, 4), (32, 4), (32, 10), (21, 20), (18, 20), (7, 10)],
            "#a5edeb",
            "#231635",
            2,
        )
        d.rectangle((4, 1, 35, 5), "#ffba45", "#261735", 1)
        d.rectangle((6, 3, 32, 3), "#ffef97")
        glass = glass.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        d = ImageDraw.Draw(glass)
    d.polygon([(11, 10), (28, 10), (20, 18)], "#f58924")
    d.line((20, 16, 20, 31), "#ffad27", 2)
    d.polygon([(10, 33), (20, 27), (29, 33)], "#f58924")
    save(glass, "waiting", 5)

    for name, color, edge in [
        ("chip", "#ffc346", "#a04621"),
        ("empty", "#375158", "#193237"),
    ]:
        im = Image.new("RGBA", (24, 24))
        d = ImageDraw.Draw(im)
        for inset, c in [(0, "#15192a"), (1, edge), (2, color), (5, edge), (6, color)]:
            d.ellipse((inset, inset, 23 - inset, 23 - inset), c)
        for i in range(8):
            a = i * math.pi / 4
            x, y = round(11.5 + 8.5 * math.cos(a)), round(11.5 + 8.5 * math.sin(a))
            d.rectangle(
                (x - 1, y - 1, x + 1, y + 1), "#fff4bc" if name == "chip" else edge
            )
        d.polygon(
            [
                (12, 7),
                (14, 11),
                (17, 12),
                (14, 14),
                (12, 17),
                (10, 14),
                (7, 12),
                (10, 11),
            ],
            edge,
        )
        save(im, name, 5)

    # Non-scannable placeholder. Real codes are generated per room.
    im = Image.new("RGB", (29, 29), "#fff9df")
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(51)
    for x, y in rng.integers(2, 27, (410, 2)):
        d.point((x, y), "#241831")
    for x, y in [(2, 2), (20, 2), (2, 20)]:
        for i, c in enumerate(["#fff9df", "#241831", "#fff9df", "#241831"]):
            d.rectangle((x + i - 1, y + i - 1, x + 7 - i, y + 7 - i), c)
    save(im, "qr-placeholder", 10)

    for name, base, glint in [
        ("badge", "#f6982f", "#ffe377"),
        ("silver", "#859ac8", "#e5faff"),
    ]:
        im = Image.new("RGBA", (80, 80))
        d = ImageDraw.Draw(im)

        def point(i, r):
            return (
                round(40 + r * math.sin(i * math.pi / 6)),
                round(40 - r * math.cos(i * math.pi / 6)),
            )

        d.polygon(
            [point(i, 35 if i % 2 == 0 else 20) for i in range(12)], glint, "#421d32", 2
        )
        for i in range(0, 12, 2):
            x, y = point(i, 35)
            d.polygon([(40, 40), (x, y), point(i + 1, 19)], base)
            d.ellipse((x - 4, y - 4, x + 4, y + 4), glint, "#421d32", 2)
        d.ellipse((20, 20, 60, 60), base, "#421d32", 2)
        d.ellipse((24, 24, 56, 56), "#351c35", glint, 2)
        d.polygon([point(i, 13 if i % 2 == 0 else 6) for i in range(12)], glint)
        save(im, name, 5)


if __name__ == "__main__":
    main()
