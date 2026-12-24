import { aliveIds, jurorIds, nominate, pickInRunoff, shuffle, vote } from "./game.js";

const pickFrom = (pool, me, count) => shuffle(pool.filter((id) => id !== me)).slice(0, count);

function actAs(g, me) {
  switch (g.phase) {
    case "nominating":
      return !g.nominations[me] && nominate(g, me, pickFrom(aliveIds(g), me, 2)) === null;
    case "runoff": {
      const { picks, candidates, seats } = g.runoff;
      return !picks[me] && pickInRunoff(g, me, pickFrom(candidates, me, seats)) === null;
    }
    case "verdict":
      return jurorIds(g).includes(me) && !g.votes[me]
        && vote(g, me, pickFrom(g.accused, me, 1)[0]) === null;
    default:
      return false;
  }
}

// One action can open a phase that needs more bot actions, such as a runoff.
// Each phase accepts one action per bot, so the loop always ends.
export function driveBots(g, bots) {
  let acted = bots.size > 0;
  while (acted) {
    acted = false;
    for (const id of aliveIds(g)) {
      if (bots.has(id) && actAs(g, id)) acted = true;
    }
  }
}
