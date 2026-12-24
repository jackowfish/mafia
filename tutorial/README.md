# The horse sale

Use Python 3.11 or newer, Pillow with FreeType, and FFmpeg with libx264 and AAC. From the repository root run `python3 -B tutorial/render.py`. This offline build writes the 78-second movie, poster and WebVTT track to `public/video/`. The selected dialogue MP3s are in `dialogue/`. The player and TV PNGs in `screens/` show a six-player example from the game UI. The blank backgrounds let the renderer animate the posters and cards separately.

To change one line, edit its caption text and offsets in `timing.py` and replace the corresponding zero-based `dialogue/sceneN.mp3`. To record the replacement with ElevenLabs instead, run `python3 -B scripts/voice/record.py sceneN` with a signed-in Codex ElevenLabs MCP connection. That command can spend credits. Check the take fits before the next cue and rerun the offline build.

Game lines live in `scripts/voice/lines.py`. The recorder takes a cue ID such as `join-2` or `--game` for the whole set. Run `python3 -B scripts/voice/master.py` to normalize and rebuild the manifest. Night, death and safe cues stay in the local unused folder.

Voices: elevenlabs.io. Earl plays Otis, Anna Mae plays Pearl and Elijah Boone plays Clem. The music and effects come from the game’s existing recordings.
