# Sunset Showdown motion preview

From the repository root, run `python3 -m http.server 8642 --bind 127.0.0.1 --directory motion` and open [the preview](http://127.0.0.1:8642/). The preview uses ES modules and local assets. No build, game server, Redis or package install is needed.

Play whole round runs a seven-player example at the default setting. A translucent touch mark simulates Dot's hold in the scripted round only. On the Peek screen, hold the phone card or use Space or Enter. Point fingers accepts two choices and Runoff takes one. Vote accepts either Guilty button. Use the controls to try the opposite ending, reconnect, replay, slow down or change the table size.

The recording is at `~/mafia-evidence/motion/round.mp4` (33 seconds, 1440 × 900, 30 fps, silent). The alternate ending, connection changes and manual input are available in the preview.

## Timing and sound

Listen for bubbling `saloon` events and use `event.detail.name`. Cues carry no player IDs, ballots or card data. Times are milliseconds at normal speed. The scripted pauses between events are for reading the screen.

| Moment | Movement | Cue |
| --- | --- | --- |
| Lobby, join | Title springs in over 620, new seat pops over 235 | `lobby`, `player-joined` |
| Deal | Backs arc from deck to measured seat positions over 380 each with 450 total stagger. Phone slides down over 510 after 115 | `card-landed` per seat, `hand-received` |
| Peek | Turn edge-on in 84, settle in 153. Hide immediately and return over 155 | `peek`, `peek-open`, `peek-hide` |
| Night, dawn | Street crossfades over 720. Lost seat sinks over 235 | `night`, `dawn`, `night-death` |
| Nominations, runoff | Title springs in over 620. Pick and lock counters punch over 195 | `point`, `finger-pointed`, `picks-locked`, `runoff` |
| Trial | Opposing posters swing in over 560 each, 235 apart | `trial`, `poster-hit` twice |
| Vote | Title 620, anonymous chip travels 230, count punches 195 from 100 | `vote`, `chip-landed` |
| Tie | Posters rock apart over 600, title settles by 620 | `hung` |
| Verdict | Dots build suspense for 1020, stamp strikes at 1180, poster swings to rest by 2050 | `verdict-drum`, `verdict-hit` |
| Win | Title 620, pixel spray 440 from 260, seats pop in a wave | `town`, `mafia` |
| Reveal | 410 per card, stagger up to 185, extra 480 before mafia. About 2.2 seconds at seven and under three at 30 | `card-turned`, `mafia-revealed` |
| Connection | Status bounces for 195, current scene stays settled | `signal-lost`, `signal-back` |
| Touch, idle | Button depresses immediately. Card drifts on a four-second half cycle | `button-press`, idle is silent |

## Integration

- `index.html` and `demo.js` are the preview shell and fixtures. Keep the scripted hold, timers and sample names out of production. The size control stress-tests layout. The fixtures don't simulate legal vote totals, runoff eligibility or win conditions for every size.
- Import `timeline`, `bindPeek`, `deal`, `sentence`, `flipAll` and `burst` from `motion.js`. Reuse the relevant card, sky, poster and canvas rules from `style.css`. The shell styles are global. The copied street, portraits, card back and chips in `art/` come from the project's design studies. Jersey 10 ships with its OFL license.
- On each new snapshot cancel the previous timeline and dispose the previous peek binding before replacing nodes. Render the new final state immediately. Skip effects on initial load and reconnect. For live changes create a timeline with the screen root and invoke the relevant effect on the new nodes. No input handler waits for an animation. Reduced motion uses 100 ms fades.
- Put a visible `.back` and an initially hidden, aria-hidden `.face` inside the private phone button. Bind it with `bindPeek(button)`. Keep secret data out of the TV DOM. Animate the public vote total only. Pass public cards to `flipAll` only when the reveal snapshot includes `allCards`. The preview puts both screens in one document for comparison.
- The optional burst uses a 320-pixel-wide canvas inside the closest `.screen article`. Call it only on impact. It removes itself after the effect.

## Checks

On an Apple M4 Max, agweb WebKit at 1440 × 960 averaged 60.0, 60.0 and 59.8 requestAnimationFrame callbacks per second at 7, 16 and 30 seats across deal, trial, chip, verdict and reveal. The 95th percentile interval was 18 ms in each run. These are desktop frame callbacks, not physical TV or older phone measurements.

Reviewed sampled Chrome frames and the WebKit recording. Two refinement passes adjusted turn and return angles, deal origins and arcs, verdict timing and swing, reveal spacing and the last-card pause. Checked actual WebKit hold and cancellation, reconnect after voting, Chrome rapid taps, blur, release, pointer cancellation, equal TV markup for both private votes, interruption, reload, reduced motion and seat/poster/card bounds for every size from 4 through 30. The larger tables have smaller labels and scrollable phone picks. A physical-device legibility and performance pass is still worthwhile.
