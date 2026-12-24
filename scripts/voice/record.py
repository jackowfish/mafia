"""Call the configured ElevenLabs MCP server through Codex's local JSON-RPC client."""

import atexit
import itertools
import json
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from lines import cache, game, spec

cache.mkdir(parents=True, exist_ok=True)

out = cache.parent
proc = subprocess.Popen(
    ["codex", "app-server"],
    cwd=out,
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE,
    stderr=subprocess.DEVNULL,
    text=True,
)
atexit.register(proc.terminate)
ids = itertools.count(1)


def rpc(method, **params):
    n = next(ids)
    print(
        json.dumps({"method": method, "id": n, "params": params}),
        file=proc.stdin,
        flush=True,
    )
    for line in proc.stdout:
        result = json.loads(line)
        if result.get("id") == n:
            if "error" in result:
                raise RuntimeError("ElevenLabs MCP request failed: " + method)
            return result["result"]
    raise RuntimeError("MCP connection closed")


rpc(
    "initialize",
    clientInfo={"name": "saloon", "version": "1"},
    capabilities={"experimentalApi": True},
)
tid = rpc("thread/start", ephemeral=True)["thread"]["id"]


def call(tool, **args):
    return rpc(
        "mcpServer/tool/call",
        threadId=tid,
        server="elevenlabs",
        tool=tool,
        arguments=args,
    )


def fetch(path):
    mp3 = path.with_suffix(".mp3")
    if mp3.exists():
        return
    a = json.loads(path.with_suffix(".json").read_text())["structuredContent"]
    for _ in range(20):
        r = call(
            "creative_get_flow_run_status",
            flow_id=a["flow_id"],
            session_ids=a["session_ids"],
        )["structuredContent"]
        if r["has_failures"]:
            raise RuntimeError("take failed")
        if r["all_completed"]:
            break
        time.sleep(3)
    for url in [
        r["generations"][0]["content_url"],
        r["generation_links"][0]["download_url"],
        r["generation_links"][0]["fallback_download_url"],
    ]:
        try:
            with urllib.request.urlopen(url, timeout=25) as f:
                data = f.read()
            subprocess.run(
                ["ffmpeg", "-v", "error", "-xerror", "-i", "pipe:0", "-f", "null", "-"],
                input=data,
                check=True,
            )
            mp3.write_bytes(data)
            print(
                path.name[:6],
                len(data),
                r["generations"][0]["duration_secs"],
                flush=True,
            )
            return
        except (OSError, subprocess.CalledProcessError):
            pass
    raise RuntimeError("audio unavailable")


def generate(lines):
    usage = call("account_get_usage")["structuredContent"]
    if usage["tier"] != "free":
        raise RuntimeError("Expected the Free account")
    print(usage["tier"], usage["character_count"], usage["character_limit"], flush=True)
    spent = usage["character_count"]
    flow = None
    pending = []
    for voice, text in dict.fromkeys(lines):
        args, path = spec(voice, text)
        receipt = path.with_suffix(".json")
        if not receipt.exists():
            if flow:
                args["flow_id"] = flow
            a = call("creative_generate_speech", **args, estimate_only=True)[
                "structuredContent"
            ]
            estimate = a["estimate"]
            spent += estimate["credits"]
            if estimate["needs_confirmation"] or spent > min(
                usage["character_count"] + 7000, usage["character_limit"] - 1200
            ):
                raise RuntimeError("budget")
            args["flow_id"] = a["flow_id"]
            for attempt in range(5):
                a = call("creative_generate_speech", **args, estimate_only=False)[
                    "structuredContent"
                ]
                if "did not start. Nothing was charged" not in a.get("error", ""):
                    break
                for waiting in pending:
                    fetch(waiting)
                pending.clear()
                print("Service busy, retrying in one minute", flush=True)
                time.sleep(60)
            if "flow_id" not in a:
                raise RuntimeError("Speech generation was not accepted")
            receipt.write_text(
                json.dumps(
                    {"structuredContent": {k: a[k] for k in ("flow_id", "session_ids")}}
                )
            )
        flow = json.loads(receipt.read_text())["structuredContent"]["flow_id"]
        pending.append(path)
        if len(pending) > 3:
            fetch(pending.pop(0))
    for path in pending:
        fetch(path)
    print("estimated total", spent)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    sys.path.insert(0, str(root / "tutorial"))
    from timing import scenes

    requests = {key: ("Earl", text) for key, text in game.items()}
    dialogue = {
        f"scene{i}": (voice, " ".join(t for _, t in parts))
        for i, (_, voice, parts) in enumerate(scenes)
    }
    requests.update(dialogue)
    keys = sys.argv[1:]
    if keys == ["--game"]:
        keys = list(game)
    if not keys or any(k not in requests for k in keys):
        raise SystemExit("Supply scene IDs, cue IDs or --game")
    generate([requests[k] for k in keys])
    for k in keys:
        if k in dialogue:
            _, path = spec(*requests[k])
            shutil.copyfile(
                path.with_suffix(".mp3"), root / "tutorial/dialogue" / f"{k}.mp3"
            )
