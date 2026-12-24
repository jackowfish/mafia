# Mafia copy

Use sentence case. Braces mark values. Use singular at 1. The current column covers the original phones and TV. ∅ means no previous text. **Refresh** rows cover the replacement phones through de939a2. Their shared summary and roster use the TV rows, except for phone-specific instructions below. Show each instruction once.

For runoffs, use the current number of open places, even if one player already has a place at trial. When the tied group shrinks, start over at the first tie. Only an unchanged group tying twice triggers a random draw. Trial counts are original nominations, never runoff picks. Each ballot closes automatically when everyone eligible submits. The Mayor can close early and count only submissions so far.

- **Table** and **table code**. Open a table, join, or watch. The **Mayor** runs it and never counts as a player.
- **Round** means one deal. Night and discussion happen out loud, including after results.
- **Mafia**, **Townsperson**, **Sheriff**, **Angel**, **Mayor** are card titles. The teams are **Town** and **Mafia**.
- **Nominate** two other living players for **trial**. In a **runoff**, **pick** one or two tied players as shown. Only living players take part.
- The **accused** defend themselves. The **jury** is every other living player. **Vote** to hang one of the accused. A tie is a **hung jury**. A **revote** keeps the same accused.
- **Dead** players and people **watching** cannot act. **Reveal cards** makes every player's card public.

Use public state on TV. Never show a role before reveal, a ballot, partners or the Mayor's note. Announce only the winning team. On phones keep partners inside the held card and clear selection highlights on submission. The Mayor alone sees the ledger and ballots.

## Shared messages

### Connection and table errors

When | Current | New
--- | --- | ---
Server failure | something went wrong | Something went wrong. Try again.
Action before joining | not joined | Join a table first.
Player uses Mayor control | host only | Only the Mayor can do that.
Missing table on join, watch or action | room not found | Table not found. Check the code.
Test code rejected by API, phone tries normal join | no such table | Table not found.
Watch after connecting | already connected to a table | Already connected to a table.
Join from TV | watch only | Join on your phone.
Second claim | mayor already seated | This table already has a Mayor.
Game action before deal | no round in progress | No round in progress.
Bot request at regular table | test players are only for test tables | Bots need a test table.
Mayor leaves via socket | the mayor can't leave their own table | The Mayor can't leave the table.
Mayor removes self | you can't drop yourself | You can't remove yourself.
Unknown player | no such player | Player not found.
Unnamed creator | Host | Mayor
Unnamed join | Stranger | Stranger
Bot name | Bot {n} | Bot {n}
Below minimum | need at least {min} players besides the mayor | Need {min} players plus the Mayor.
Above maximum | too many players - the deck holds {max} | Too many players. Limit {max}.
No space for bots | the deck is full (max {max} players) | Table full. Limit {max} players.
Action timeout | Lost connection. Check the table and try again. | Connection lost. Try again.

### Round and ballot errors

When | Current | New
--- | --- | ---
Remove or mark accused dead | not while they're on trial - see it through first | Wait until their trial ends.
Remove or mark tied player dead | not mid-runoff - settle it first | Wait until the runoff ends.
Invalid alive value | bad call | Choose dead or alive.
Change status outside round | they're not in this round | That player isn't in this round.
Nominate or close outside nominations | nominations aren't open | Nominations aren't open.
Any ballot outside round | you're not in this round | You're not in this round.
Dead nomination or runoff | the dead don't point fingers | You're dead and can't pick players.
Wrong nomination count | nominate exactly two players | Nominate exactly two players.
Duplicate nomination | pick two different players | Nominate two different players.
Self nomination | you can't nominate yourself | You can't nominate yourself.
Invalid nominee | pick living players | Nominate living players.
Close with too few nominees | need at least two nominated players | Two players need nominations.
Pick or close outside runoff | there's no runoff | No runoff in progress.
Duplicate runoff pick | pick different players | Pick different players.
Invalid candidate | pick among the tied | Pick only tied players.
Self in runoff | you can't pick yourself | You can't pick yourself.
Close empty runoff | nobody has picked yet | No picks yet.
Vote or close outside voting | the vote isn't open | Voting isn't open.
Dead voter | the dead don't vote | You're dead and can't vote.
Accused voter | the accused don't vote | The accused can't vote.
Invalid target | vote for one of the accused | Vote for one of the accused.
Close empty vote | nobody has voted yet | No votes yet.
Revote without tie | the jury isn't hung | Only a hung jury can vote again.
Open nominations outside table or results | wrong moment | Open nominations after the deal or results.
Open vote outside trial | wrong moment | Wait for the trial to open voting.
Wrong runoff count | pick exactly {one/two} of the tied | Pick {1/2} from the tied players.

### Cards and private messages

When | Current | New
--- | --- | ---
Black or diamond ace | The Mafia | Mafia
Mafia peek | Every night you pick somebody to put in the ground. Don't get caught. | Each night, the Mafia choose one player to kill.
Town card | Townsperson | Townsperson
Town peek | You're just here for a drink. Watch faces, point fingers, and vote well. | Find the Mafia and vote to hang them.
King of hearts | The Sheriff | Sheriff
Sheriff peek | Every night you point at one player while the town sleeps - the mayor tells you if they're the mafia. | Each night, point to one player and the Mayor signals if they're Mafia.
Ace of hearts | The Angel | Angel
Angel peek | Every night you pick one soul to watch over. If the mafia comes for them, they live. | Each night, protect one player from the Mafia.
King of spades | The Mayor | Mayor
Mayor peek | You run this town - in the open. Everyone knows you're clean. Narrate the nights, then open the vote. | Lead the night and discussion without voting.
Mayor only, Mafia at least half and Angel alive | the mafia has the numbers - the angel is all that stands between them and the town. | The Angel is alive, so Mafia hasn't won yet.

## TV

### Start and lobby

When | Current | New
--- | --- | ---
Tab | Mafia TV | Mafia TV
Game title | MAFIA | Mafia
Create | Open a table | Open a table
Code placeholder | TABLE CODE | Table code
Code accessible name | Table code | Table code
Existing table | Watch a table | Watch
Create failed | Could not open a table. | Couldn't open a table.
Connecting or offline | Reconnecting… | Connecting… / Reconnecting…
Before deal badge | Lobby | remove
Before deal heading | The saloon | Lobby
Below minimum | {n} players · Need {min} to deal | {n} players · Need {min} plus the Mayor
Enough | {n} players · Need {min} to deal | {n} players
Over limit | {n} players · Need {min} to deal | {n} players · Limit {max}
No Mayor | Waiting for a mayor | Waiting for a Mayor
Ready with Mayor | ∅ | Waiting for the Mayor to deal

### All phases

When | Current | New
--- | --- | ---
Table badge | Table {code} | Table {code}
Join link | Join on your phone at {URL} | Join at {URL}
Exit | Stop watching | Stop watching
After deal | Round {n} | Round {n}
After deal | {n} mafia dealt | {n} Mafia dealt
Mayor, bot, dead tags | Mayor / Bot / Dead | Mayor / Bot / Dead
Late join | At the bar | Watching
Submitted | Done | Done
Eligible, pending | ∅ | Deciding
Accused during voting | Done | Accused
Missing name | Someone | Someone
Town wins | Town wins | Town wins
Mafia wins | Mafia wins | Mafia wins

### Table through reveal

When | Current | New
--- | --- | ---
Table | Cards out | Night and discussion
Nominations | Point two fingers | Nominate 2 players
Nominations progress | {in} / {total} nominations in | {in}/{total} submitted
Runoff | Runoff | Runoff
First or narrowed tie | {in} / {total} in · Pick {n} from {names} | {in}/{total} submitted · Pick {n} from {names}
Same group tied once | Tie again and the deck decides. | If all tie again, we draw at random.
Second full tie, trial through results | The deck broke the tie. | A random draw broke the tie.
Trial | The trial | Trial
Speeches | Time for speeches. | Each accused player speaks.
Trial and voting | {name} · {n} nominations | {name} · {n} nominations
Voting | Who hangs? | Voting
Jury progress | {in} / {total} votes in | {in}/{total} jury votes
Results | The verdict | Results
Tie | Hung jury | Hung jury · Nobody hangs
Majority | {name} hangs | {name} hangs
Final tally | {name} · {n} votes | {name} · {n} votes
Reveal | Cards up | Cards revealed
Reveal grid | {name} {title} | {name} {title}
Card alt text | Face down / {title} {rank}{suit} | Face down / {title} {rank}{suit}

## Player phone

### Join and lobby

When | Current | New
--- | --- | ---
Title | MAFIA | Mafia
Name field | your name | Your name
Code placeholder | TABLE CODE | Table code
Join | sit down | Join
Alternative | or | or
No code | open the saloon | Open a table
Home screen title | mafia | Mafia
Above title | est. tonight · pop. dwindling | remove
No link | a saloon full of liars. one of them is armed. | remove
Link prefilled | pull up a stool at table {code} | remove
Name placeholder | {example name} | remove
Code accessible name | ∅ | Table code
Footer | Made with ♥ by {author} | remove
Below minimum | {n} at the table (plus the mayor) - need at least {min} to deal. | {n} players · Need {min} plus the Mayor
Above maximum | {n} players at the table. share the link, then deal when everyone's seated. | {n} players · Limit {max}
Ready | {n} players at the table. share the link, then deal when everyone's seated. | {n} players · Waiting for the Mayor to deal
Test ready | {n} players at the table. deal, then run the game solo - the bots point and vote themselves. | {n} players · Waiting for the Mayor to deal
No Mayor, within limits | ∅ | Waiting for a Mayor
Code entered | clear the code to host | Clear code to open a table
Create failed | couldn't open the saloon | Couldn't open a table.
Missing code | enter a table code | Enter a table code.
Missing name | enter your name | Enter your name.
Removed | the mayor showed you the door. | The Mayor removed you.
Leave after deal, player / watching | walk out mid-game? your seat empties for good. | Leave and lose your card? / Leave the table?
Rename prompt | your name | Your name
Link copied | copied | Copied

### Refresh phone entry and navigation

When | Current | New
--- | --- | ---
Form name and code labels | Your name / Table code | Your name / Table code
Code already labeled | TABLE CODE | remove
Join | Sit down | Join
Code present, new Mayor | Take the mayor’s seat | Be the Mayor
Create | Open the saloon | Open a table
Missing fields | Enter a table code. / Enter your name. | Enter a table code. / Enter your name.
Create failed | Could not open the saloon. | Couldn't open a table.
Network failed | Could not reach the saloon. | Couldn't connect. Try again.
Removed | The mayor showed you the door. | The Mayor removed you.
Own name | You: {name} | {name}
Share, success | Copy link / Copied | Copy link / Copied
Copy fallback | Copy the table link | Copy link
Lobby | Rename / Your name | Rename / Your name
Exit | Leave | Leave
Exit after deal, player / watching | Walk out mid-game? Your seat empties for good. | Leave and lose your card? / Leave the table?
Offline | Reconnecting… | Reconnecting…

### All phases on both phones

When | Current | New
--- | --- | ---
Table code label | table | Table
Share | copy link | Copy link
Lobby rename | ✏ name | Rename
Exit | ↩ leave | Leave
Offline | 🔌 lost the table - reconnecting… | Reconnecting…
Card accessible name | your card - hold to peek | Hold to see your secret card
Table, results or win before reveal, Mayor only | flip everyone's cards | Reveal cards
Own name | you: {name} (mayor) | {name} (Mayor)
Self tag | you | You
Mayor tag | 🎩 mayor | Mayor
Bot tag | 🤖 bot | Bot
Missing name | someone | Someone
Roster, late | at the bar | Watching
Roster, dead | ☠ dead | Dead
Roster, pending | deciding… | Deciding
Roster, submitted | done ✓ | Done
Roster, accused during voting | done ✓ | Accused
After deal | round {n} | Round {n}
After deal | {n} mafia dealt | {n} Mafia dealt
Lobby | gathering | Lobby
Table | cards out | Night and discussion
Nominations | nominations | Nominations
Runoff | runoff | Runoff
Trial | the trial | Trial
Voting | the vote | Voting
Results | judgment | Results
Reveal | cards up | Cards revealed
Nominations progress | {in}/{total} accusations in | {in}/{total} submitted
Runoff progress | {in}/{total} runoff picks in | {in}/{total} submitted
Voting progress | {in}/{total} votes in | {in}/{total} jury votes
Card down | hold the card to peek - keep it close to your chest | Hold to see your secret card.
Card held | hold the card to peek - {blurb} | {blurb}
Mafia with partners, held only | 🔫 Your partner(s) in crime: {names}. | Mafia partners · {names}
Watching | you're watching this round from the bar. you'll be dealt in at the next shuffle. | Watching until the next deal.
Dead | ☠ you're dead. enjoy the show - no pointing, no voting. | You're dead and can't nominate or vote.
Town wins | ☀️ every last mafia is in the ground. the town wins. | Town wins
Mafia wins | 🔫 the mafia has the town outnumbered. nothing left to stop them - mafia wins. | Mafia wins

### Table, nominations and runoff

When | Current | New
--- | --- | ---
Table heading | the cards are dealt | remove
Table | cards are out. keep yours close - the mayor runs the night from here. | Follow the Mayor's instructions.
Living, choosing | point two fingers | Nominate 2 players
Nomination rule | nominate two players you don't trust. the two most-accused stand trial. | The two most nominated players stand trial.
Runoff first or narrowed | dead heat for the gallows | {n} tied
Unchanged tie | still deadlocked | Still tied
Runoff choice | {n} tied for the last poster / the posters. point one finger / two fingers - among the tied only. | Pick {1/2} from the tied players.
Repeat warning | nobody budged. … tie again and the deck decides. | If all tie again, we draw at random.
Grid accessible name | nominate two players | Nominate 2 players / Pick {1/2}
Choice tile | {name} | {name}
Submit | lock them in | Nominate / Pick {1/2}
Submitted, waiting | your accusations are in. | Submitted · Waiting for others
Dead or watching | point two fingers | Waiting for nominations
Runoff, dead or watching | point one finger / two fingers - among the tied only. | Living players pick {1/2}.

### Trial and voting

When | Current | New
--- | --- | ---
Heading | the accused stand | remove
Poster | WANTED | Accused
Poster name | {name} | {name}
Poster count | {n} finger(s) pointed | {n} nominations
Random draw, trial and voting | the runoff wouldn't break, so the deck drew the posters. | A random draw broke the tie.
Accused, trial | each gives their speech. then the mayor calls the vote. | Give your defense.
Others, trial | each gives their speech. then the mayor calls the vote. | Listen to both defenses.
Accused, voting | the town votes on your fate. sit tight. | The accused can't vote.
Eligible, voting | pick who hangs. choose well. | Vote to hang one player.
Dead or watching, voting | pick who hangs. choose well. | Waiting for the jury.
Vote button | guilty | Vote
Vote accessible name | guilty | Vote for {name}
Selected button | your vote ✓ | remove
Submitted | your vote is cast. | Voted · Waiting for the jury

### Results and reveal

When | Current | New
--- | --- | ---
Tied | the jury hangs. | Hung jury
Tied explanation | dead heat. talk it out - then the town votes again. same two on the posters. | Nobody hangs · Waiting for the Mayor
Majority | the town has spoken. | {name} hangs
Majority explanation | {name} swings. whether the town chose well, only the mayor knows. | remove
Tally | {name} {n} votes | {name} {n} votes
Reveal heading | every card on the table | remove
Revealed card | {name} {title} | {name} {title}
Revealed card alt text | {rank}{suit} | {rank}{suit}

### Refresh player actions

When | Current | New
--- | --- | ---
Card down | Hold to peek | Hold to see your secret card.
Mafia card held | Partners: {names} | Mafia partners · {names}
Late | Watching from the bar. You’re in next round. | Watching until the next deal.
Dead | You’re dead. No pointing or voting. | You're dead and can't nominate or vote.
Table | Keep your card close. The mayor runs the night. | Follow the Mayor's instructions.
Nominations | Lock in | Nominate
Runoff | Lock in | Pick {1/2}
Submitted, hide choices | Locked in | Submitted · Waiting for others
Accused during voting | The town votes on your fate. | The accused can't vote.
Jury | Guilty · {name} | Vote for {name}
Already voted | You voted for {name} | Voted · Waiting for the jury

## Mayor phone

Use the common phone header, counts, roster, card, results and reveal text above. The Mayor never sees player submission controls.

### Lobby and settings

When | Current | New
--- | --- | ---
Settings button | ⚙ house rules | Roles
Settings title | house rules | Roles
Dismiss accessible name | close | Close
Sheriff toggle | deal the Sheriff (K♥) - investigates one player each night | Sheriff (K♥) checks one player each night
Angel toggle | deal the Angel (A♥) - watches over one player each night | Angel (A♥) protects one player each night
Effective date | the host holds the Mayor (K♠) and runs the table. rule changes take effect at the next deal. | Changes apply at the next deal.
Dismiss | done | Done
Test row | 🧪 test players | Bots
Count accessible name | how many test players to add | Bots to add
Add | add bots | Add bots
Ready or below minimum | deal the cards | Deal
Enough players | {n} players at the table. share the link, then deal when everyone's seated. | {n} players
Test ready | {n} players at the table. deal, then run the game solo - the bots point and vote themselves. | {n} players
Over limit, disabled | too many players (max {max}) | Deal
Remove accessible name | drop {name} | Remove {name}
Confirm | show {name} the door? | Remove {name} from the table?

### After deal

When | Current | New
--- | --- | ---
Private ledger closed | 🎩 mayor's ledger - tap to peek | Show ledger
Private ledger open | 🎩 mayor's ledger - tap to hide | Hide ledger
Ledger | {name} {title} | {name} {title}
Alive accessible name | mark {name} dead | Mark {name} dead
Dead accessible name | revive {name} | Revive {name}
Table | cards are out. run the nights out loud - when the town wants blood, open nominations. the game runs until the mafia all hang, or nobody's left to stop them. | Lead the night and discussion, then open nominations.
Nominations | point two fingers | Waiting for nominations
Runoff | point one finger / two fingers - among the tied only. | Living players pick {1/2}.
Runoff action | close the runoff | Close runoff
Trial | each gives their speech. then the mayor calls the vote. | Let both accused players speak, then open voting.
Voting | the vote is open. chase the stragglers, then close it. | Close voting early to skip missing votes.
Hung jury | dead heat. talk it out - then the town votes again. same two on the posters. | Revote on the same two or open new nominations.
Results, private voters per target | {names} | {names}
Table or results | open nominations | Open nominations
Table | shuffle & redeal | Redeal
Nominations | close nominations | Close nominations
Trial | call the vote | Open voting
Voting | close the vote | Close voting
Hung jury | call a revote | Revote
Results | open nominations - next day | Open nominations
Reveal | shuffle up - next round | Next round

### Refresh Mayor actions

When | Current | New
--- | --- | ---
Lobby | House rules | Roles
Role settings | Sheriff / Angel | Sheriff (K♥) checks one player each night / Angel (A♥) protects one player each night
Dialog | ∅ | Changes apply at the next deal.
Dismiss | Done | Done
Test count accessible name | Bot count | Bots to add
Test table | Add bots | Add bots
Deal | Deal the cards | Deal
Over limit, count shown in summary | Too many players · Max {max} | Deal
Remove | Drop | Remove
Confirm | Show {name} the door? | Remove {name} from the table?
Player controls | Mark dead / Revive | Mark dead / Revive
Private view | Hold for the mayor’s ledger | Hold to see the ledger
Table | Run the nights out loud. Mark deaths below. | Lead the night and discussion, then open nominations.
Table | Redeal | Redeal
Table or results | Open nominations | Open nominations
Nominations | Close nominations | Close nominations
Runoff | Close runoff | Close runoff
Trial | Call the vote | Open voting
Voting | Close vote | Close voting
Hung jury | Revote | Revote
Results, held ledger only | {name} voted for {target} | {name} voted for {target}
Before reveal | Reveal cards | Reveal cards
Reveal | Next round | Next round

## Terminology check

“Point” describes the Sheriff's actual gesture at night. The saloon event name, host fields and pointer events are internal. Existing CSS can display labels in capitals or lowercase. Keep the source in sentence case.

## Flow questions

- The original phone has no way to claim a TV table. The replacement phone adds **Be the Mayor**. Its current claim button also appears at tables that already have a Mayor, and the server rejects a second claim.
- The original phone exits even if the server refuses to let an accused or tied player leave. The replacement waits for acceptance. Changing the URL fragment while seated can also leave the old table on screen in the original phone.
- A win can appear alongside new nominations or voting, and the original Mayor can see two reveal buttons. Decide whether to keep these controls for correcting mistakes. No rule or transition changes here.
- The original Mayor's note and voter list can be read without opening the ledger. Keep them private on the new Mayor screen. Never copy the replacement player's selected names or vote target into the waiting state.

## Suggestions only

### Designs

The local design files generate art. For screen mockups use **Join**, **Be the Mayor** and **Open a table**. Label the two posters **Accused** and the jury buttons **Vote**. Reserve space for two-digit counts and the longest repeat warning. Keep the drawing of a card back free of role-specific labels.

### Voice

Only these takes need wording review. Keep the other recordings.

Take | Issue | Suggested line
--- | --- | ---
Lesson join | A table code may be text only | Enter the table code on your phone and tap Join.
Lesson mayor | Match the claim button | One person taps Be the Mayor to run the game.
Lesson point | Physical pointing suggests a public ballot | Nominations are open to living players.
Lesson pick | Match the submit button | Choose two other living players on your phone and tap Nominate.
Lesson trial | Clarify who speaks | Both accused players get to defend themselves.
Lesson tie | A revote is optional | On a tie, nobody hangs and the Mayor can call a revote.
Lesson hang | Play may end | The player with more votes hangs, but their card stays secret.
Nominate, “Time to point fingers” and “Get those picks in” | Distinguish nominations from runoff picks | Nominate two players.
Waiting, “Still taking picks” and “Lock in when you're ready” | Match the action | Waiting for nominations.
Runoff, “Still tied. Pick again.” | Only accurate on a repeat | Use only for a repeat, otherwise use the existing “Runoff time.”

### Tutorial

Use **Join** for “Take a seat” and “Join table”, **Be the Mayor** for “Claim mayor”, **Waiting for the Mayor** for “Waiting for deal” and **Hold to see your secret card** for “Hold to peek”. Remove “Your phone only” when the secret-card instruction is visible.

Use **Mark dead**, **Nominate 2 players**, **Nominate**, **Pick 1** and **Voted** for “Mark death”, “Point two fingers”, “Lock in both”, “Pick for the last spot” and “Vote cast”. Show **Revote** on the Mayor's phone and **Vote** on the jury's phones. Keep captions matched to the approved recordings.
