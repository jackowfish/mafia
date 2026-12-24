# Saloon screens

Run Node 24 with `npm ci`, then `REDIS_URL=redis://127.0.0.1:6379 npm start`. Open [the TV](http://localhost:3000/tv) to create or watch a table. On [a phone](http://localhost:3000/), enter the code to sit or claim mayor. Leave the code blank to host. For bots, enter a name and the test pin (default `SPEAKEASY`) as the code, sit down, add bots and deal. Watch that `TEST-XXXX` code on the TV. Use separate browser profiles for different phones. Run `npm run lint` and `TEST_REDIS_URL=redis://127.0.0.1:6379 npm test` against disposable Redis.

## File boundaries under public/

| Owner | Files |
| --- | --- |
| TV | `tv.html`, `js/tv/main.js`, `js/tv/screens.js`, `css/tv.css` |
| Sound | `js/tv/sound.js` and audio assets |
| Player | `js/phone/player.js`, `css/player.css`, join form in `index.html` (keep IDs) |
| Mayor | `js/phone/mayor.js`, `css/mayor.css` |
| Shared | `js/phone/main.js` handles seats and routing. `js/phone/frame.js` is optional placeholder UI. Keep `js/shared/`, `css/base.css` and `art/` common. |

Use native modules. Scope phone CSS under `[data-screen="player"]` or `[data-screen="mayor"]`. Both stylesheets load together. Paper Pa2 is the layout reference. `shared/dom.js` exports `el(tag, className, ...children)`, `button(label, click, className)`, `portrait(member, "seat" | "bust")`, `tile(member, status)`, `card(hand?)`, `header(state)`, `titles` and `nameOf(state, id)`. Names are plain text. Portrait numbers run from 0 to 47. Set `--street` to e.g. `url("/art/moon-tv.png")` (day, dusk, moon × tv, phone, controls).

## Screen contract

Each screen exports only `render(root, state, secret, actions)`. Paint the final state synchronously. Keep inputs, scroll containers, dialogs and held buttons mounted across updates. Refresh their contents in place. Use `actions.signal` for listeners and cleanup on exit. The first snapshot after load or reconnect has `actions.previous === null`. Otherwise it holds the prior public state. Compare phase, round and relevant counts before playing effects. Duplicate snapshots are possible.

Phones get `actions.me`, `send(event, payload?)` (Promise of success), `leave()`, `rename()` and `copyLink()`. Event names and payloads live in `src/sockets.js`. TV gets `exit()` and always receives null for secret. TV main calls `sound(state, previous, null)` on snapshots and `sound(currentState, null, event)` on bubbling `saloon` events. Read `event.detail.name`. Keep cues anonymous.

Cancel the previous timeline before updating. After painting, for example, use `if (actions.previous?.phase === "trial" && state.phase === "verdict") effects.enter(title, "vote")` with `effects = timeline(root)` from `shared/motion.js`. See [motion notes](../motion/README.md). Call `bindPeek(button)` once on a stable `.peek` with visible `.back` and hidden `.face[aria-hidden=true]`. Dispose on removal. Keep roles and partners inside the face.

## Snapshots

Every state has `roomId, hasMayor, isTest, settings, minPlayers, maxPlayers, phase, round, mafiaCount, members`. A member has `id, name, look, isHost, isBot, inRound, alive, acted`. Lobby is round 0. Later rounds include `winner` (null, town or mafia). A win can happen without a phase change.

| Phase | Extra public fields |
| --- | --- |
| lobby, table | None |
| nominating | `nomsIn, nomsTotal` |
| runoff | `runoff` with `candidates, seats, locked, attempt, picksIn, picksTotal` |
| trial, verdict, results | `accused: [{id,count}]`, `drawnByLot` |
| verdict | Also `votesIn, votersTotal` |
| results | Also `verdict` with `counts, hung, condemnedId` |
| reveal | `allCards` keyed by member ID, public only here |

Phone secret has `card` (null until dealt), optionally `partners, nominated, runoffPick, votedFor`. The mayor gets private `allCards`, optional `mayorNote` and results-only `ballot`. See `src/views.js`. Only the server resolves phases, including automatic bot actions.
