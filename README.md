# mafia

A card dealer and ballot box for in-person mafia. The app shuffles the deck, hands everyone a secret card, and runs the daily trial - everything else (nights, kills, saves, speeches) happens out loud at the table. A TV can show the public side of the game, with music and a host, and it works without a TV too. The game runs until the mafia are the last ones standing or they've all been hanged.

## Screens

- **TV:** open `/tv` on the big screen and pick *Open a table*. It shows a QR code, the players, the count of votes and the results. Click *Turn on sound* for the music and the host.
- **Phones:** scan the code or open the site and enter the table code. If the table has no mayor yet, the phone offers *Be the Mayor*.
- **Without a TV:** leave the code blank on a phone and pick *Open a table*. That phone is the mayor.

The server never sends the TV a hidden card, the ledger, the mayor's note or who voted for whom.

## The deck

Real playing cards (SVGs from [me.uk/cards](https://www.me.uk/cards/), CC0, tinted to match the app). The important roles are always face cards; townsfolk get number cards:

| card | position |
| --- | --- |
| A♠ A♣ A♦ | The Mafia - they know each other |
| A♥ | The Angel |
| K♥ | The Sheriff |
| K♠ | The Mayor - always the host, never shuffled in |
| 2-10, any suit | Townsperson |

The black aces come out one at a time as the table grows: 1 mafia at 4-8 players, 2 at 9-12, 3 at 13+. The host holds the Mayor card, runs the table, and controls the deal and the votes - they're never dealt a playing role. The mayor also gets a private ledger of every hand, so they can referee the nights.

## A round

1. Host deals. Every player gets a card - hold it to peek. Mafia see their partners on screen.
2. The mayor narrates the nights out loud, old-school, and taps *Mark dead* for a night kill (undo with *Revive*). The dead can't point fingers or vote, and no phase waits on them - but nobody sees their card.
3. When the town wants blood, the mayor opens nominations: the living point two fingers, and the two most-accused stand trial. A tie for a trial spot goes to a runoff among the tied. If the same players all tie twice, the deck draws.
4. Speeches out loud, then the mayor calls the vote. Every living player but the accused votes on who hangs.
5. The verdict names the hanged (they're marked dead automatically) and the vote counts - but never their card, and never who voted for whom. The full ballot and every hand are the mayor's alone. Ties hang the jury: the town talks it out and revotes on the same two.
6. The app calls the game itself: town wins when the last mafia falls; mafia wins when they have the numbers (they control every vote and every night). One wrinkle - at parity with the Angel still alive the game isn't over, and only the mayor is told why, since saying so would out the Angel.
7. When it's called, the mayor flips every card face-up, then shuffles up the next round.

4+ players plus the mayor. Rooms expire after 24h idle.

## Run

```
docker build -t mafia .
docker run --rm -p 3000:3000 mafia
```

Open http://localhost:3000.

## Develop

```
npm ci
npm start            # needs Redis at REDIS_URL
npm run lint
TEST_REDIS_URL=redis://127.0.0.1:6379 npm test
```

Without `TEST_REDIS_URL`, the server tests are skipped and only the rules and the views are tested.

| path | what |
| --- | --- |
| `src/deck.js` | the cards and their roles |
| `src/game.js` | the rules, with no I/O |
| `src/bots.js` | the players of a test table |
| `src/views.js` | what the whole room may see, and what one member may see |
| `src/store.js` | rooms in Redis, and the lock for each room |
| `src/sockets.js` | the Socket.IO events |
| `public/js/tv` | the TV screens, the music and the host |
| `public/js/phone` | the player and mayor screens |
| `public/js/shared` | the parts that both use, as plain ES modules with no build step |

[docs/frontend.md](docs/frontend.md) has the contract between the screens and the server, [docs/copy.md](docs/copy.md) has the text, and [scripts/band/SAMPLES.md](scripts/band/SAMPLES.md) credits the recordings in the music.

Member IDs are public. A phone proves its seat with a secret token from `join`, and the mayor uses the host token. A person who lost their token takes their seat back by name, but that doesn't work for the seat of the mayor.

## Config

| env | default | what |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `REDIS_URL` | `redis://127.0.0.1:6379` | Redis connection string. If unset or pointing at localhost, an in-container Redis is started; otherwise the bundled one stays off. |
| `TEST_PIN` | `SPEAKEASY` | Pin that opens a hidden solo test table (see below). Set to `""` to disable. |

## Deploy (HA)

Point `REDIS_URL` at a shared Redis (any non-localhost host) and run as many replicas as you like - Socket.IO uses the Redis adapter so rooms and events are shared across instances.

## House rules (host settings)

- deal the Sheriff (K♥)
- deal the Angel (A♥)

## Test games (solo)

There's a hidden back room for trying the app out alone. It's not shown anywhere in the lobby - to open it, type the **test pin** into the *Table code* box (with a name filled in) and tap *Join*. The pin lives on the server (`TEST_PIN`, default `SPEAKEASY`), never in the client bundle, so a normal player sees no sign the mode exists. A wrong guess just falls through to an ordinary join.

Test tables:

- get a `TEST-XXXX` code and live in their own Redis namespace (`testroom:*`), so they never collide with or show up alongside real tables.
- let the host seat **auto-playing bots** (*Add bots* in the lobby) to fill the seats. Bots are dealt in like any player, then point and vote themselves - the moment the mayor opens nominations they resolve to a trial, and a called vote resolves to a verdict. One person can run a whole game start to finish, no second device needed.

Everything else is a normal game: mark night kills, open nominations, open voting, reveal cards. Enter the `TEST-XXXX` code on `/tv` to watch it.

Set `TEST_PIN` to change the pin, or `TEST_PIN=""` to disable test tables entirely.
