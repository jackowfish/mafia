"""Export the Paper cast and streets at their native pixel resolution."""
from pathlib import Path
from random import Random

from saloon import CAST, portrait, street

OUT = Path(__file__).resolve().parents[1] / "public" / "art"


def export():
    OUT.mkdir(exist_ok=True)
    cast = list(CAST.values())
    rng = Random(42)
    parts = list(zip(*cast))
    # Pair each hat with a different accessory in every group of eight.
    for group in range(1, 6):
        for i, hat in enumerate(parts[0]):
            look = [rng.choice(options) for options in parts]
            look[0] = hat
            look[4] = parts[4][(i + group) % len(parts[4])]
            cast.append(look)
    for i, look in enumerate(cast):
        for size in ("bust", "seat"):
            image = portrait(*look, icon=size == "seat")
            image.save(OUT / f"{size}-{i}.png", optimize=True)
    for phase in ("day", "dusk", "moon"):
        for device, w, h in (("phone", 195, 422), ("tv", 480, 270)):
            street(w, h, phase).save(OUT / f"{phase}-{device}.png", optimize=True)


if __name__ == "__main__":
    export()
