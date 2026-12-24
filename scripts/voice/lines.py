"""Approved game cues. Private moments remain outside the web root."""

import hashlib
import json
from pathlib import Path

cache = Path.home() / "mafia-evidence/voice/cache"
voices = {
    "Earl": "Zww7Vk68Pv9fU5HAxzk9",
    "Elijah": "LNV6ahDtkAOqwn1X3R7a",
    "Anna Mae": "ZWXzVHMaBqdYrMK8hFcO",
}
private = {"night", "death", "safe"}

# Each opener replaces its short cue the first time a table reaches the moment.
first = {
    "open": "Join on your phone. Take a seat and keep your phone handy.",
    "join": "Settle in where you can see everybody’s face.",
    "ready": "We’ve got a table. Deal when everybody’s ready.",
    "deal": "Hold your card to see it. Let go to hide it.",
    "night": "Eyes closed, folks. Listen for your cue.",
    "death": "If you’re dead, sit out nominations and voting. Keep your card hidden.",
    "safe": "Everybody made it through the night. Talk over what happened.",
    "nominate": "If you’re alive, choose other living players on your phone. Tap Nominate to send your choices.",
    "waiting": "When you’re happy with your choices, tap Nominate.",
    "runoff": "We’ve got a tie for trial. Pick from the tied players on your phone.",
    "trial": "Each accused player gets a defense. Hear ’em out.",
    "vote": "Alive and off the stand? Vote in secret for who hangs.",
    "last": "If you’re on the jury, check that your vote went through.",
    "hang": "The player with more votes hangs. Keep that card face down.",
    "tie": "Hung jury. Nobody hangs, so talk it over before the next call.",
    "town": "Town wins. The fight’s over, folks.",
    "mafia": "The town’s been taken over. That settles the round.",
    "reveal": "Cards are face up. See whose story holds water.",
    "again": "Fresh deal. Check your new card before we start.",
}
short = {
    "open": ["Pull up a chair.", "Saloon’s open.", "Boots welcome. Spurs optional."],
    "join": ["Howdy, partner.", "Scoot on over.", "Room at the rail."],
    "ready": ["Ready to deal.", "That’ll do for a table.", "Deal when you’re ready."],
    "deal": ["Cards are out.", "Keep ’em close.", "Your eyes only, partner."],
    "night": ["Night falls.", "Moon’s up.", "Last light’s gone."],
    "death": ["Tip your hats, folks.", "Sad morning in town.", "We’re short a chair."],
    "safe": [
        "Everybody made it to breakfast.",
        "All present and yawning.",
        "Whole town’s still here.",
    ],
    "nominate": ["Time for nominations.", "Who stands trial?", "Send those names in."],
    "waiting": [
        "Still taking names.",
        "Check your phone, partner.",
        "Make your picks when you’re ready.",
    ],
    "runoff": [
        "Runoff time.",
        "Still tied. Pick again.",
        "Back to the phones for a runoff.",
    ],
    "trial": [
        "Court’s in session.",
        "Let’s hear those alibis.",
        "You’ve got the floor.",
    ],
    "vote": ["Cast your vote.", "Jury, it’s your turn.", "Ballot box is open."],
    "last": ["Still taking votes.", "Check those ballots.", "Jury’s still out."],
    "hang": ["The town has spoken.", "That settles the vote.", "Verdict’s in."],
    "tie": ["Hung jury.", "Dead even. Talk it over.", "A tie. Nobody hangs."],
    "town": [
        "Town takes it!",
        "Chalk it up for the town.",
        "Town wins. Hats in the air!",
    ],
    "mafia": [
        "Town’s under new management.",
        "The town lost this round.",
        "The town’s been taken over!",
    ],
    "reveal": ["Cards up!", "Read ’em and weep.", "So that’s what you held."],
    "again": [
        "Fresh deal. Fresh alibis.",
        "New round, same saloon.",
        "Back in the saddle.",
    ],
}

game = {
    f"{moment}-{idx}": text
    for moment in first
    for idx, text in enumerate([first[moment], *short[moment]])
}


def spec(voice, text):
    # Emphasis and pauses for retakes. Keep the original words for the script.
    text = {
        "Boots welcome. Spurs optional.": "Boots welcome! Spurs, optional.",
        "Still taking votes.": "Still taking VOTES.",
        "Hung jury.": "Hung jury!",
    }.get(text, text)
    args = {
        "prompt": text,
        "voice_id": voices[voice],
        "model_id": "eleven_v3",
        "generations_count": 1,
    }
    key = hashlib.sha256(json.dumps(args, sort_keys=True).encode()).hexdigest()
    return args, cache / key
