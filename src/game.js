import { MAFIA_CARDS, TOWN_CARDS, roleOf } from "./deck.js";

// Each action changes the game in place.
// It returns an error message for the player, or null when it succeeds.

export const defaultSettings = () => ({ sheriffEnabled: true, angelEnabled: true });

const specialsCount = (s) => (s.sheriffEnabled ? 1 : 0) + (s.angelEnabled ? 1 : 0);
export const minPlayersFor = (s) => Math.max(4, 2 + specialsCount(s));
export const maxPlayersFor = (s) => TOWN_CARDS.length + MAFIA_CARDS.length + specialsCount(s);
export const mafiaCountFor = (n) => (n >= 13 ? 3 : n >= 9 ? 2 : 1);

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const aliveIds = (g) => g.players.filter((id) => g.alive[id]);
export const idsWithRole = (g, role) => g.players.filter((id) => roleOf(g.cards[id]) === role);
export const jurorIds = (g) => aliveIds(g).filter((id) => !g.accused.includes(id));

const clearedVote = () => ({
  nominations: {},   // memberId -> [a, b]
  tally: null,       // nomineeId -> nomination count
  runoff: null,      // { candidates, seats, locked, picks, attempt }
  drawnByLot: false,
  accused: null,     // [idA, idB]
  votes: {},         // memberId -> accusedId
  verdict: null,     // { counts, votes, hung, condemnedId }
});

export function newRound(playerIds, settings, prev) {
  const deck = MAFIA_CARDS.slice(0, mafiaCountFor(playerIds.length));
  if (settings.sheriffEnabled) deck.push("KH");
  if (settings.angelEnabled) deck.push("AH");
  deck.push(...shuffle(TOWN_CARDS).slice(0, playerIds.length - deck.length));
  const dealt = shuffle(deck);
  const players = shuffle(playerIds);
  return {
    round: prev ? prev.round + 1 : 1,
    phase: "table",
    players,
    cards: Object.fromEntries(players.map((id, i) => [id, dealt[i]])),
    alive: Object.fromEntries(players.map((id) => [id, true])),
    ...clearedVote(),
  };
}

export function mafiaHasNumbers(g) {
  const living = aliveIds(g);
  const mafia = living.filter((id) => roleOf(g.cards[id]) === "mafia").length;
  return mafia > 0 && mafia >= living.length - mafia;
}

export function gameOutcome(g) {
  const roles = aliveIds(g).map((id) => roleOf(g.cards[id]));
  if (!roles.includes("mafia")) return "town";
  if (mafiaHasNumbers(g) && !roles.includes("angel")) return "mafia";
  return null;
}

// Closes the phase when every living player that it waits for has acted.
function closeIfEveryoneActed(g) {
  const living = aliveIds(g);
  if (!living.length) return;
  if (g.phase === "nominating" && living.every((id) => g.nominations[id])) {
    settleNominations(g);
  } else if (g.phase === "runoff" && living.every((id) => g.runoff.picks[id])) {
    settleRunoff(g);
  } else if (g.phase === "verdict") {
    const jurors = jurorIds(g);
    if (jurors.length && jurors.every((id) => g.votes[id])) settleVote(g);
  }
}

function startTrial(g, accused) {
  g.accused = accused;
  g.runoff = null;
  g.phase = "trial";
}

function settleNominations(g) {
  const tally = {};
  for (const id of Object.values(g.nominations).flat()) {
    if (g.alive[id]) tally[id] = (tally[id] || 0) + 1;
  }
  const ranked = Object.keys(tally).sort((a, b) => tally[b] - tally[a]);
  if (ranked.length < 2) return false;
  g.tally = tally;
  const cut = tally[ranked[1]];
  const locked = ranked.filter((id) => tally[id] > cut);
  const tied = ranked.filter((id) => tally[id] === cut);
  if (locked.length + tied.length === 2) {
    startTrial(g, [...locked, ...tied]);
  } else {
    g.runoff = { candidates: tied, seats: 2 - locked.length, locked, picks: {}, attempt: 1 };
    g.phase = "runoff";
  }
  return true;
}

function settleRunoff(g) {
  const ro = g.runoff;
  const counts = Object.fromEntries(ro.candidates.map((id) => [id, 0]));
  for (const id of Object.values(ro.picks).flat()) counts[id] += 1;
  const ranked = [...ro.candidates].sort((a, b) => counts[b] - counts[a]);
  const cut = counts[ranked[ro.seats - 1]];
  const winners = ranked.filter((id) => counts[id] > cut);
  const tied = ranked.filter((id) => counts[id] === cut);
  if (winners.length + tied.length === ro.seats) {
    startTrial(g, [...ro.locked, ...winners, ...tied]);
  } else if (tied.length < ro.candidates.length) {
    g.runoff = {
      candidates: tied,
      seats: ro.seats - winners.length,
      locked: [...ro.locked, ...winners],
      picks: {},
      attempt: 1,
    };
  } else if (ro.attempt < 2) {
    g.runoff = { ...ro, picks: {}, attempt: ro.attempt + 1 };
  } else {
    // With three players left the picks are forced, so another runoff cannot break the tie.
    g.drawnByLot = true;
    startTrial(g, [...ro.locked, ...shuffle(tied).slice(0, ro.seats)]);
  }
}

function settleVote(g) {
  const [a, b] = g.accused;
  const counts = { [a]: 0, [b]: 0 };
  for (const id of Object.values(g.votes)) counts[id] += 1;
  const hung = counts[a] === counts[b];
  const condemnedId = hung ? null : counts[a] > counts[b] ? a : b;
  if (condemnedId) g.alive[condemnedId] = false;
  g.verdict = { counts, votes: { ...g.votes }, hung, condemnedId };
  g.phase = "results";
}

// Removes the pending choices of a dead or absent player.
// A nomination that names the player is void as a pair, so its owner chooses again.
function forgetChoices(g, goneId) {
  delete g.nominations[goneId];
  delete g.votes[goneId];
  if (g.runoff) delete g.runoff.picks[goneId];
  for (const [voter, picks] of Object.entries(g.nominations)) {
    if (picks.includes(goneId)) delete g.nominations[voter];
  }
}

function whyTheyMustStay(g, memberId) {
  if (["trial", "verdict"].includes(g.phase) && g.accused.includes(memberId)) {
    return "Wait until their trial ends.";
  }
  if (g.phase === "runoff" && g.runoff.candidates.includes(memberId)) {
    return "Wait until the runoff ends.";
  }
  return null;
}

export function removePlayer(g, memberId) {
  if (!g.players.includes(memberId)) return null;
  const err = whyTheyMustStay(g, memberId);
  if (err) return err;
  g.players = g.players.filter((id) => id !== memberId);
  delete g.cards[memberId];
  delete g.alive[memberId];
  forgetChoices(g, memberId);
  closeIfEveryoneActed(g);
  return null;
}

export function setAlive(g, memberId, alive) {
  if (typeof alive !== "boolean") return "Choose dead or alive.";
  if (!g.players.includes(memberId)) return "That player isn't in this round.";
  if (!alive) {
    const err = whyTheyMustStay(g, memberId);
    if (err) return err;
  }
  g.alive[memberId] = alive;
  if (!alive) {
    forgetChoices(g, memberId);
    closeIfEveryoneActed(g);
  }
  return null;
}

export function openNominations(g) {
  if (!["table", "results"].includes(g.phase)) return "Open nominations after the deal or results.";
  Object.assign(g, clearedVote(), { phase: "nominating" });
  return null;
}

export function nominate(g, me, picks) {
  if (g.phase !== "nominating") return "Nominations aren't open.";
  if (!g.players.includes(me)) return "You're not in this round.";
  if (!g.alive[me]) return "You're dead and can't pick players.";
  if (!Array.isArray(picks) || picks.length !== 2) return "Nominate exactly two players.";
  if (picks[0] === picks[1]) return "Nominate two different players.";
  if (picks.includes(me)) return "You can't nominate yourself.";
  if (!picks.every((id) => g.players.includes(id) && g.alive[id])) return "Nominate living players.";
  g.nominations[me] = picks;
  closeIfEveryoneActed(g);
  return null;
}

export function closeNominations(g) {
  if (g.phase !== "nominating") return "Nominations aren't open.";
  return settleNominations(g) ? null : "Two players need nominations.";
}

export function pickInRunoff(g, me, picks) {
  if (g.phase !== "runoff") return "No runoff in progress.";
  if (!g.players.includes(me)) return "You're not in this round.";
  if (!g.alive[me]) return "You're dead and can't pick players.";
  const { seats, candidates } = g.runoff;
  if (!Array.isArray(picks) || picks.length !== seats) {
    return `Pick ${seats} from the tied players.`;
  }
  if (new Set(picks).size !== picks.length) return "Pick different players.";
  if (!picks.every((id) => candidates.includes(id))) return "Pick only tied players.";
  if (picks.includes(me)) return "You can't pick yourself.";
  g.runoff.picks[me] = picks;
  closeIfEveryoneActed(g);
  return null;
}

export function closeRunoff(g) {
  if (g.phase !== "runoff") return "No runoff in progress.";
  if (!Object.keys(g.runoff.picks).length) return "No picks yet.";
  settleRunoff(g);
  return null;
}

export function callVote(g) {
  if (g.phase !== "trial") return "Wait for the trial to open voting.";
  g.phase = "verdict";
  return null;
}

export function vote(g, me, accusedId) {
  if (g.phase !== "verdict") return "Voting isn't open.";
  if (!g.players.includes(me)) return "You're not in this round.";
  if (!g.alive[me]) return "You're dead and can't vote.";
  if (g.accused.includes(me)) return "The accused can't vote.";
  if (!g.accused.includes(accusedId)) return "Vote for one of the accused.";
  g.votes[me] = accusedId;
  closeIfEveryoneActed(g);
  return null;
}

export function closeVote(g) {
  if (g.phase !== "verdict") return "Voting isn't open.";
  if (!Object.keys(g.votes).length) return "No votes yet.";
  settleVote(g);
  return null;
}

export function revote(g) {
  if (g.phase !== "results" || !g.verdict.hung) return "Only a hung jury can vote again.";
  Object.assign(g, { votes: {}, verdict: null, phase: "verdict" });
  return null;
}

export function reveal(g) {
  g.phase = "reveal";
  return null;
}
