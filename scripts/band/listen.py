"""Build the listening page from the finished recordings. One file that opens from disk."""

import base64
import html
import json
from collections import defaultdict
from urllib.parse import quote

from cues import CUES, HERE, OUT, load
from samples import ARCHTOP, BASS, BRUSHES, FENDER, GANJO, VCSL

DESERT = "Clean Fender with tremolo, harmonica, archtop guitar, bowed and plucked upright bass, brushed tom"
# Title, phase, one sentence, instruments. The order is the order of a game.
MUSIC = {
    "desert": ("Desert road", "Lobby",
               "The tune in the minor with a lot of air: low electric guitar first, then harmonica.", DESERT),
    "night": ("Lamps out", "Night and table talk",
              "One bowed note, and a far guitar that remembers bits of the tune.",
              "Clean Fender, bowed upright bass, archtop guitar, harmonica"),
    "nominations": ("Who, me?", "Nominations",
                    "The tune hides in the bass while guitars mutter answers over brushes.",
                    "Plucked upright bass, brushes, archtop guitar, clean Fender"),
    "runoff": ("Waiting", "Runoff",
               "The nominations tune without its brushes, over a bowed note.",
               "Plucked and bowed upright bass, brushed tom, clean Fender, archtop guitar"),
    "sundown": ("Sundown", "Vote",
                "The slippery four notes of the tune circle over one bowed note and never settle.", DESERT),
    "hung": ("One short", "Hung jury",
             "The tune stops one note before home. The rattle effect plays first.",
             "Clean Fender, archtop guitar, plucked upright bass, brushed tom"),
    "town": ("Doors fly open", "Town wins",
             "The house band turns up for the first time all game and finishes the tune in F major.",
             "Old player piano, guitar banjo, archtop guitar, harmonica, upright bass, brushes, kick"),
    "mafia": ("Long shadows", "Mafia wins",
              "The same ending in D minor, played by the desert.", DESERT),
    "reveal": ("Cards up", "Reveal",
               "One guitar plays the tune kindly in F, then turns it back to the desert for the lobby.",
               "Clean Fender with tremolo"),
}
FOLDERS = {"rub": "Cabasa", "thump": "Cajon", "tap": "Cajon", "clave": "Claves", "bell": "Nepalese hand bell",
           "crank": "Ratchet", "swish": "Shaker", "snap": "Slapstick", "spurs": "Sleigh bells",
           "rattle": "Vibraslap", "knock": "Woodblock", "tick": "Woodblock"}


def sound(name):
    return "data:audio/mpeg;base64," + base64.b64encode((OUT / f"{name}.mp3").read_bytes()).decode()


def credit_takes():
    """List every recording in the music, pinned by revision and Git blob."""
    pinned = dict([VCSL, BASS, ARCHTOP, FENDER, GANJO, BRUSHES])
    used = defaultdict(set)
    for name in MUSIC:
        for note in json.loads((OUT / f"{name}.json").read_text())["notes"]:
            used[note["repo"]].add((note["take"], note["file"]))
    lines = []
    for repo, takes in sorted(used.items()):
        lines += [f"### {repo} ({len(takes)} takes)", ""]
        for path, file in sorted(takes):
            name = path.rpartition("/")[2]
            if repo in pinned:
                url = f"https://github.com/{repo}/blob/{pinned[repo]}/{quote(path)}"
                lines.append(f"- [{name}]({url}) `{file.partition('.')[0]}`")
            else:
                lines.append(f"- {name}, from the archive listed under Music")
        lines.append("")
    manifest = HERE / "SAMPLES.md"
    head, _, rest = manifest.read_text().partition("<!-- takes -->\n")
    _, _, tail = rest.partition("<!-- end of takes -->\n")
    manifest.write_text(f"{head}<!-- takes -->\n\n" + "\n".join(lines) + f"\n<!-- end of takes -->\n{tail}")


def main():
    load()
    credit_takes()
    checks = json.loads((OUT / "checks.json").read_text())
    music = []
    for name, (title, use, text, instruments) in MUSIC.items():
        meta = json.loads((OUT / f"{name}.json").read_text())
        start = meta["guard"] / 44100
        length = meta["seconds"]
        buttons = "" if meta["once"] else f"""<div class="play">
        <button data-start="{start}" data-length="{length}">Loop without a gap</button>
        <button class="join" data-start="{start}" data-length="{length}" data-from="-6">Hear the join</button></div>"""
        kind = "plays once" if meta["once"] else "loop"
        music.append(f"""<article class="track"><small>{use} · {length:.0f}s, {kind}</small>
        <h2>{title}</h2><p>{html.escape(text)}</p>{buttons}
        <audio controls preload="metadata" src="{sound(name)}"></audio><footer>{instruments}</footer></article>""")
    effects = []
    for i, (name, (title, detail, _, layers)) in enumerate(CUES.items(), 1):
        used = ", ".join(dict.fromkeys(FOLDERS[layer[0]] for layer in layers))
        effects.append(f"""<article><small>{i:02} / {name.upper()} · {checks[name]['seconds']:.2f}s</small>
        <h2>{title}</h2><p>{detail}</p><audio controls preload="metadata" src="{sound(name)}"></audio>
        <footer>{used}</footer></article>""")
    page = HERE.joinpath("listen.html").read_text()
    page = page.replace("<!-- music -->", "\n".join(music)).replace("<!-- cues -->", "\n".join(effects))
    (OUT / "index.html").write_text(page)
    print(OUT / "index.html", f"{(OUT / 'index.html').stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
