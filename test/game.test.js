import assert from "node:assert/strict";
import { test } from "node:test";
import { driveBots } from "../src/bots.js";
import { roleOf } from "../src/deck.js";
import * as game from "../src/game.js";

const SETTINGS = game.defaultSettings();
const ids = (n) => Array.from({ length: n }, (_, i) => `p${i}`);

// The cards are fixed: p0 is the mafia, p1 the sheriff, p2 the angel and the others are town.
function fixedRound(n) {
  const g = game.newRound(ids(n), SETTINGS);
  g.players = ids(n);
  g.cards = Object.fromEntries(
    ids(n).map((id, i) => [id, ["AS", "KH", "AH"][i] ?? `${i - 1}S`])
  );
  return g;
}

function onTrial(n, accused) {
  const g = fixedRound(n);
  Object.assign(g, { phase: "trial", accused, tally: Object.fromEntries(accused.map((id) => [id, 3])) });
  return g;
}

test("the number of mafia grows with the table", () => {
  for (const [n, mafia] of [[4, 1], [8, 1], [9, 2], [12, 2], [13, 3]]) {
    const g = game.newRound(ids(n), SETTINGS);
    assert.equal(game.idsWithRole(g, "mafia").length, mafia, `${n} players`);
    assert.equal(new Set(Object.values(g.cards)).size, n, "each card is dealt once");
    assert.ok(!Object.values(g.cards).includes("KS"), "the mayor card stays out of the deck");
  }
});

test("house rules decide which special cards are in the deck", () => {
  const g = game.newRound(ids(6), { sheriffEnabled: false, angelEnabled: false });
  const roles = new Set(Object.values(g.cards).map(roleOf));
  assert.deepEqual(roles, new Set(["mafia", "town"]));
});

test("the two players with the most nominations stand trial", () => {
  const g = fixedRound(5);
  game.openNominations(g);
  assert.equal(game.nominate(g, "p0", ["p1", "p2"]), null);
  game.nominate(g, "p1", ["p0", "p2"]);
  game.nominate(g, "p2", ["p0", "p1"]);
  game.nominate(g, "p3", ["p0", "p1"]);
  assert.equal(g.phase, "nominating");
  game.nominate(g, "p4", ["p0", "p1"]);
  assert.equal(g.phase, "trial");
  assert.deepEqual(new Set(g.accused), new Set(["p0", "p1"]));
});

test("nominations refuse illegal picks", () => {
  const g = fixedRound(5);
  assert.match(game.nominate(g, "p0", ["p1", "p2"]), /aren't open/);
  game.openNominations(g);
  game.setAlive(g, "p4", false);
  assert.match(game.nominate(g, "p4", ["p1", "p2"]), /dead/);
  assert.match(game.nominate(g, "p0", ["p1"]), /exactly two/);
  assert.match(game.nominate(g, "p0", ["p1", "p1"]), /different/);
  assert.match(game.nominate(g, "p0", ["p0", "p1"]), /yourself/);
  assert.match(game.nominate(g, "p0", ["p1", "p4"]), /living/);
  assert.match(game.nominate(g, "guest", ["p1", "p2"]), /not in this round/);
});

test("a death voids each nomination that names the dead player", () => {
  const g = fixedRound(6);
  game.openNominations(g);
  game.nominate(g, "p0", ["p5", "p1"]);
  game.nominate(g, "p1", ["p2", "p3"]);
  game.setAlive(g, "p5", false);
  assert.deepEqual(Object.keys(g.nominations), ["p1"]);
});

test("a runoff that stays tied is drawn by lot after two attempts", () => {
  const g = fixedRound(3);
  game.openNominations(g);
  const pointAtOthers = (act) => {
    act(g, "p0", ["p1", "p2"]);
    act(g, "p1", ["p0", "p2"]);
    act(g, "p2", ["p0", "p1"]);
  };
  pointAtOthers(game.nominate);
  assert.equal(g.phase, "runoff");
  pointAtOthers(game.pickInRunoff);
  assert.equal(g.runoff.attempt, 2);
  pointAtOthers(game.pickInRunoff);
  assert.equal(g.phase, "trial");
  assert.equal(g.drawnByLot, true);
  assert.equal(new Set(g.accused).size, 2);
});

test("a runoff with partial progress keeps the winner and narrows the rest", () => {
  const g = fixedRound(6);
  g.phase = "runoff";
  g.runoff = { candidates: ["p0", "p1", "p2"], seats: 2, locked: [], picks: {}, attempt: 1 };
  game.pickInRunoff(g, "p3", ["p0", "p1"]);
  game.pickInRunoff(g, "p4", ["p0", "p2"]);
  game.closeRunoff(g);
  assert.deepEqual(g.runoff, { candidates: ["p1", "p2"], seats: 1, locked: ["p0"], picks: {}, attempt: 1 });
});

test("the vote hangs the player with more votes", () => {
  const g = onTrial(5, ["p0", "p1"]);
  game.callVote(g);
  assert.match(game.vote(g, "p0", "p1"), /accused can't vote/);
  assert.match(game.vote(g, "p2", "p3"), /one of the accused/);
  game.vote(g, "p2", "p0");
  game.vote(g, "p3", "p0");
  game.vote(g, "p4", "p1");
  assert.equal(g.phase, "results");
  assert.equal(g.verdict.condemnedId, "p0");
  assert.equal(g.alive.p0, false);
  assert.equal(game.gameOutcome(g), "town");
});

test("a tied vote hangs nobody and allows a revote", () => {
  const g = onTrial(4, ["p0", "p1"]);
  game.callVote(g);
  game.vote(g, "p2", "p0");
  game.vote(g, "p3", "p1");
  assert.equal(g.verdict.hung, true);
  assert.equal(game.aliveIds(g).length, 4);
  assert.equal(game.revote(g), null);
  assert.equal(g.phase, "verdict");
  assert.deepEqual(g.accused, ["p0", "p1"]);
});

test("the mafia wins at parity only after the angel is dead", () => {
  const g = fixedRound(5);
  for (const id of ["p1", "p3", "p4"]) game.setAlive(g, id, false);
  assert.equal(game.gameOutcome(g), null);
  assert.equal(game.mafiaHasNumbers(g), true);
  game.setAlive(g, "p2", false);
  assert.equal(game.gameOutcome(g), "mafia");
});

test("a player on trial can't leave or die", () => {
  const g = onTrial(5, ["p0", "p1"]);
  assert.match(game.removePlayer(g, "p0"), /trial ends/);
  assert.match(game.setAlive(g, "p1", false), /trial ends/);
  assert.equal(game.removePlayer(g, "p4"), null);
  assert.ok(!g.players.includes("p4"));
});

test("a table of bots plays each vote to the end", () => {
  for (let i = 0; i < 200; i++) {
    const players = ids(4 + (i % 12));
    const bots = new Set(players);
    const g = game.newRound(players, SETTINGS);
    game.openNominations(g);
    driveBots(g, bots);
    assert.equal(g.phase, "trial");
    game.callVote(g);
    driveBots(g, bots);
    assert.equal(g.phase, "results");
  }
});
