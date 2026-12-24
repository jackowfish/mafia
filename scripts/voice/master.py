"""Master the game reads from the private recording cache and verify decoded audio."""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

from lines import cache, game, private, spec

public = Path(__file__).resolve().parents[2] / "public/audio/voice"
unused = cache.parent / "v2/unused"
brief = {"deal", "again", "trial"}


def ff(*args):
    return subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-hide_banner", *args],
        stderr=subprocess.PIPE,
        text=True,
        check=True,
    ).stderr


def level(path):
    log = ff("-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-")
    stats = json.loads(log[log.rindex("{") : log.rindex("}") + 1])
    return float(stats["input_i"]), float(stats["input_tp"])


def length(path):
    return float(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-of",
                "csv=p=0",
                "-show_entries",
                "format=duration",
                path,
            ]
        )
    )


def master(raw, target, limit):
    with tempfile.TemporaryDirectory() as folder:
        cut = Path(folder) / "cut.wav"
        trim = "silenceremove=start_periods=1:start_threshold=-44dB:start_duration=0.012:start_silence=0.024"
        ff(
            "-i",
            raw,
            "-af",
            f"{trim},areverse,{trim},areverse,highpass=f=65,apad=pad_dur=0.06",
            "-ar",
            "48000",
            "-ac",
            "1",
            cut,
        )
        speed = max(1, length(cut) / 2.44) if limit else 1
        if speed > 1.14:
            raise ValueError(f"Record a shorter take for {target.name}")
        gain = -15.45 - level(cut)[0]
        for _ in range(3):
            ff(
                "-i",
                cut,
                "-af",
                f"atempo={speed},volume={gain}dB,alimiter=limit=0.74:level=0:latency=1",
                "-b:a",
                "128k",
                target,
            )
            loudness, peak = level(target)
            if abs(loudness + 16) < 0.45 and peak < -1:
                break
            gain += min(-16 - loudness, -1.3 - peak)


def check(path, limit):
    duration = length(path)
    loudness, peak = level(path)
    log = ff("-i", path, "-af", "silencedetect=noise=-44dB:d=0.06", "-f", "null", "-")
    if (
        "silence_start: 0\n" in log
        or (limit and duration > 2.5)
        or abs(loudness + 16) > 1
        or peak >= -1
    ):
        raise ValueError(
            f"Check {path.name}, {duration}s, {loudness} LUFS, {peak} dBTP"
        )
    return round(duration, 3)


def build():
    verify = "--check" in sys.argv
    rows = {public: []} if verify else {public: [], unused: []}
    for directory in rows:
        directory.mkdir(parents=True, exist_ok=True)
    for key, text in game.items():
        moment, n = key.split("-")
        directory = unused if moment in private else public
        if directory not in rows:
            continue
        target = directory / (key + ".mp3")
        limit = moment in brief and n != "0"
        raw = spec("Earl", text)[1].with_suffix(".mp3")
        if not verify and (raw.exists() or not target.exists()):
            master(raw, target, limit)
        data = {
            "id": key,
            "moment": moment,
            "file": target.name,
            "duration": check(target, limit),
        }
        if n == "0":
            data["first"] = True
        if key == "runoff-2":
            data["repeat"] = True
        rows[directory].append(data)
    for directory, manifest in rows.items():
        if verify:
            if json.loads((directory / "manifest.json").read_text()) != manifest:
                raise ValueError("Voice manifest does not match the mastered files")
        else:
            (directory / "manifest.json").write_text(
                json.dumps(manifest, indent=2) + "\n"
            )
        print(len(manifest), directory.name)


if __name__ == "__main__":
    build()
