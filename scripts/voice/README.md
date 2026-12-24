# Table cues

Run `python3 -B scripts/voice/master.py --check` from the repository root with FFmpeg and ffprobe installed. This checks the public MP3s and manifest offline.

Each moment has an introductory take at index 0 and three short alternatives. Only runoff-2 requires another tie. The night, death and safe reads stay outside the game in `~/mafia-evidence/voice/v2/unused`.

For a new recording, edit the text in lines.py and run `python3 -B scripts/voice/record.py join-1` with the desired cue ID. This uses the signed-in ElevenLabs MCP connection and can spend credits. The cache under `~/mafia-evidence/voice/cache` is keyed by the prompt, voice and model settings. Run `python3 -B scripts/voice/master.py` to rebuild from that cache. A fresh machine needs the unused takes in its cache or unused directory to rebuild both sets.

Voices by elevenlabs.io. These Free plan recordings are for noncommercial use. Check the [publication rules](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) before sharing publicly.
