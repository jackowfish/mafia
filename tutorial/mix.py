"""Mix game recordings with unretimed dialogue. No service access."""

import json
import subprocess
from pathlib import Path

from timing import duration, scenes

here = Path(__file__).parent
audio = here.parent / "public/audio"


def level(path):
    log = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            path,
            "-af",
            "loudnorm=print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    ).stderr
    return float(json.loads(log[log.rindex("{") : log.rindex("}") + 1])["input_i"])


def mix(target):
    cmd = ["ffmpeg", "-nostdin", "-y", "-v", "error"]
    filters = []

    def add(path, start, effects):
        index = len(filters)
        cmd.extend(["-i", path])
        filters.append(
            f"[{index}:a]aresample=48000,{effects},adelay={round(start * 1000)}:all=1[s{index}]"
        )

    for idx, (start, _, _) in enumerate(scenes):
        path = here / "dialogue" / f"scene{idx}.mp3"
        gain = -15.6 - level(path)
        add(
            path,
            start,
            f"highpass=f=65,volume={gain}dB,alimiter=limit=0.74:level=0:latency=1,pan=stereo|c0=0.707*c0|c1=0.707*c0",
        )
    for name, start, offset, end in [
        ("desert", 0, 0.25, 60),
        ("desert", 59.75, 0.25, 70.13),
        ("town", 70.13, 0, 74.85),
        ("desert", 74.85, 10.63, 78),
    ]:
        span = end - start
        fade = 0.23 if end != duration else 0.86
        add(
            audio / f"{name}.mp3",
            start,
            f"atrim=start={offset}:duration={span},asetpts=PTS-STARTPTS,afade=t=in:d=0.09,afade=t=out:st={span - fade}:d={fade},volume=-12.5dB",
        )
    for name, start in [
        ("join", 4.59),
        ("open", 9.02),
        ("deal", 12.8),
        ("deal", 20.22),
        ("point", 42.64),
        ("point", 43.47),
        ("open", 44.4),
        ("trial", 46.16),
        ("vote", 65.25),
        ("vote", 66.21),
        ("vote", 67.37),
        ("hang", 68.42),
        ("deal", 71.89),
        ("open", 75.51),
    ]:
        add(audio / f"{name}.mp3", start, "volume=-5dB")
    n = len(filters)
    filters.append(
        "".join(f"[s{i}]" for i in range(n))
        + f"amix=inputs={n}:normalize=0,volume=1.4dB,atrim=end_sample={duration * 48000},alimiter=limit=0.82:level=0:latency=1[mix]"
    )
    subprocess.run(
        cmd
        + [
            "-filter_complex",
            ";".join(filters),
            "-map",
            "[mix]",
            "-t",
            str(duration),
            target,
        ],
        check=True,
    )
