"""Otis unless marked. Starts in seconds, followed by caption offsets within each take."""

# Each entry gives (offset, text). Joining the captions reproduces the recording prompt.
scenes = [
    (
        0.5,
        "Earl",
        [
            (0, "That fella in the red scarf?"),
            (2.14, "That's Clem."),
            (3.47, "Sold me a horse this morning."),
        ],
    ),
    (
        5.9,
        "Earl",
        [(0, "Mighty fine horse."), (1.79, "I oughta know."), (3.19, "It was mine.")],
    ),
    (11.2, "Earl", [(0, "Now, watch what the Mayor deals him.")]),
    (
        16.5,
        "Earl",
        [
            (0, "Mafia."),
            (1.59, "Hold your card to see who you are."),
            (3.77, "Keep it to yourself."),
        ],
    ),
    (
        23,
        "Earl",
        [
            (0, "Town wants the Mafia gone."),
            (2.56, "Clem wants to take over town."),
            (5.28, "Reckon he’ll tell you that?"),
        ],
    ),
    (
        31,
        "Earl",
        [
            (0, "At night, follow the Mayor."),
            (2.65, "While the town sleeps, the Mafia pick a victim."),
            (6, "Sorry, Hank."),
        ],
    ),
    (
        39,
        "Earl",
        [
            (0, "Now talk."),
            (1.12, "Who was awake?"),
            (2.74, "Nominate two other living players."),
            (5.31, "The two most nominated stand trial."),
        ],
    ),
    (48, "Anna Mae", [(0, "Clem, where were you last night?")]),
    (52, "Elijah", [(0, "Ask my horse.")]),
    (
        56,
        "Earl",
        [
            (0, "See, that’s how you bluff."),
            (1.73, "Tell a story."),
            (2.77, "Give it a witness who can’t talk."),
        ],
    ),
    (
        63.35,
        "Earl",
        [
            (0, "Everyone still alive except the accused"),
            (2.84, "votes on who hangs."),
            (5.23, "Then it’s night again, unless somebody’s won."),
        ],
    ),
    (
        71.78,
        "Earl",
        [
            (0, "Pull your chairs in close."),
            (2.26, "Mayor, deal ’em in."),
            (4.5, "And nobody buy that horse."),
        ],
    ),
]
ends = [
    5.42,
    10.19,
    13.35,
    21.95,
    29.88,
    38.36,
    46.58,
    50.62,
    53.86,
    60.73,
    71.59,
    77.92,
]
duration = 78


def timestamp(seconds):
    ms = round(seconds * 1000)
    return f"00:{ms // 60000:02}:{ms // 1000 % 60:02}.{ms % 1000:03}"


def captions():
    yield "WEBVTT\n\n"
    for (start, _, parts), end in zip(scenes, ends, strict=True):
        for j, (delay, text) in enumerate(parts):
            until = start + parts[j + 1][0] if j + 1 < len(parts) else end
            yield f"{timestamp(start + delay)} --> {timestamp(until)}\n{text}\n\n"
