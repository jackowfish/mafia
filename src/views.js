import { MAYOR_CARD, cardFace, cardWithBlurb } from "./deck.js";
import {
  aliveIds, gameOutcome, idsWithRole, jurorIds, mafiaHasNumbers, maxPlayersFor, minPlayersFor,
} from "./game.js";

function hasActed(g, id) {
  if (!g.alive[id]) return true;
  if (g.phase === "nominating") return !!g.nominations[id];
  if (g.phase === "runoff") return !!g.runoff.picks[id];
  if (g.phase === "verdict") return g.accused.includes(id) || !!g.votes[id];
  return false;
}

const allHands = (g) => Object.fromEntries(g.players.map((id) => [id, cardFace(g.cards[id])]));

// Everybody in the room receives this state.
// Never add a hidden card, a ballot, a seat token or the note for the mayor.
export function publicState(roomId, { meta, members, looks, game: g, settings, bots, isTest }) {
  const out = {
    roomId,
    hasMayor: !!meta.hostId,
    settings,
    isTest,
    minPlayers: minPlayersFor(settings),
    maxPlayers: maxPlayersFor(settings),
    phase: g ? g.phase : "lobby",
    round: g ? g.round : 0,
    mafiaCount: g ? idsWithRole(g, "mafia").length : 0,
    members: Object.entries(members).map(([id, name]) => {
      const inRound = !!g?.players.includes(id);
      return {
        id,
        name,
        look: looks[id],
        isHost: id === meta.hostId,
        isBot: bots.has(id),
        inRound,
        alive: inRound ? g.alive[id] : true,
        acted: inRound && hasActed(g, id),
      };
    }),
  };
  if (!g) return out;

  out.winner = gameOutcome(g);

  if (g.phase === "nominating") {
    out.nomsIn = Object.keys(g.nominations).length;
    out.nomsTotal = aliveIds(g).length;
  }
  if (g.phase === "runoff") {
    const { candidates, seats, locked, attempt, picks } = g.runoff;
    out.runoff = {
      candidates, seats, locked, attempt,
      picksIn: Object.keys(picks).length,
      picksTotal: aliveIds(g).length,
    };
  }
  if (["trial", "verdict", "results"].includes(g.phase)) {
    out.accused = g.accused.map((id) => ({ id, count: g.tally[id] || 0 }));
    out.drawnByLot = g.drawnByLot;
  }
  if (g.phase === "verdict") {
    out.votesIn = Object.keys(g.votes).length;
    out.votersTotal = jurorIds(g).length;
  }
  if (g.phase === "results") {
    const { counts, hung, condemnedId } = g.verdict;
    out.verdict = { counts, hung, condemnedId };
  }
  if (g.phase === "reveal") out.allCards = allHands(g);
  return out;
}

function mayorState(g) {
  const out = { card: cardWithBlurb(MAYOR_CARD), allCards: allHands(g) };
  if (g.phase === "results") out.ballot = g.verdict.votes;
  // A public message about this case would show that the Angel is alive.
  if (!gameOutcome(g) && mafiaHasNumbers(g)) {
    out.mayorNote = "the mafia has the numbers - the angel is all that stands between them and the town.";
  }
  return out;
}

export function privateState({ meta, game: g }, id) {
  if (!g) return { card: null };
  if (id === meta.hostId) return mayorState(g);
  if (!g.players.includes(id)) return { card: null };
  const out = { card: cardWithBlurb(g.cards[id]) };
  if (g.nominations[id]) out.nominated = g.nominations[id];
  if (g.runoff?.picks[id]) out.runoffPick = g.runoff.picks[id];
  if (g.votes[id]) out.votedFor = g.votes[id];
  if (out.card.role === "mafia") {
    const partners = idsWithRole(g, "mafia").filter((m) => m !== id);
    if (partners.length) out.partners = partners;
  }
  return out;
}
