import assert from "node:assert/strict";
import { test } from "node:test";
import * as game from "../src/game.js";
import { privateState, publicState } from "../src/views.js";

const HOST = "mayor";
const PLAYERS = ["p0", "p1", "p2", "p3", "p4"];

function room() {
  const g = game.newRound(PLAYERS, game.defaultSettings());
  g.players = [...PLAYERS];
  g.cards = { p0: "AS", p1: "KH", p2: "AH", p3: "2S", p4: "3S" };
  return {
    meta: { hostId: HOST, hostToken: "secret-host" },
    members: Object.fromEntries([HOST, ...PLAYERS].map((id) => [id, `name ${id}`])),
    looks: Object.fromEntries([HOST, ...PLAYERS].map((id, i) => [id, i])),
    seats: Object.fromEntries(PLAYERS.map((id) => [id, `secret-${id}`])),
    settings: game.defaultSettings(),
    bots: new Set(),
    isTest: false,
    game: g,
  };
}

function eachPhase() {
  const phases = {};
  const save = (r) => { phases[r.game.phase] = structuredClone(r); };
  const r = room();
  save(r);
  game.openNominations(r.game);
  game.nominate(r.game, "p0", ["p1", "p2"]);
  save(r);

  const tied = structuredClone(r);
  Object.assign(tied.game, {
    phase: "runoff",
    runoff: { candidates: ["p0", "p1", "p2"], seats: 2, locked: [], picks: { p3: ["p0", "p1"] }, attempt: 1 },
  });
  save(tied);

  Object.assign(r.game, { phase: "trial", accused: ["p0", "p1"], tally: { p0: 3, p1: 2 } });
  save(r);
  game.callVote(r.game);
  game.vote(r.game, "p2", "p0");
  save(r);
  game.closeVote(r.game);
  save(r);
  return phases;
}

const KEYS = {
  base: ["roomId", "hasMayor", "settings", "isTest", "minPlayers", "maxPlayers", "phase", "round", "mafiaCount", "members", "winner"],
  table: [],
  nominating: ["nomsIn", "nomsTotal"],
  runoff: ["runoff"],
  trial: ["accused", "drawnByLot"],
  verdict: ["accused", "drawnByLot", "votesIn", "votersTotal"],
  results: ["accused", "drawnByLot", "verdict"],
};

test("the public state has only the listed fields in each phase", () => {
  const phases = eachPhase();
  assert.deepEqual(Object.keys(phases), ["table", "nominating", "runoff", "trial", "verdict", "results"]);
  for (const [phase, r] of Object.entries(phases)) {
    const state = publicState("ABCD", r);
    assert.deepEqual(Object.keys(state).sort(), [...KEYS.base, ...KEYS[phase]].sort(), phase);
    for (const m of state.members) {
      assert.deepEqual(Object.keys(m), ["id", "name", "look", "isHost", "isBot", "inRound", "alive", "acted"]);
    }
    const json = JSON.stringify(state);
    for (const secret of ["secret-", "Mafia\"", "Sheriff\"", "Angel\"", "\"AS\"", "\"KH\"", "\"AH\""]) {
      assert.ok(!json.includes(secret), `${phase} contains ${secret}`);
    }
  }
});

test("the public runoff and verdict have counts but no voters", () => {
  const { runoff, results } = eachPhase();
  assert.deepEqual(
    Object.keys(publicState("ABCD", runoff).runoff).sort(),
    ["attempt", "candidates", "locked", "picksIn", "picksTotal", "seats"]
  );
  assert.deepEqual(publicState("ABCD", results).verdict, {
    counts: { p0: 1, p1: 0 }, hung: false, condemnedId: "p0",
  });
});

test("the reveal shows every card", () => {
  const r = room();
  game.reveal(r.game);
  assert.equal(Object.keys(publicState("ABCD", r).allCards).length, PLAYERS.length);
});

test("only the mayor gets the ledger, the ballot and the note about the angel", () => {
  const { results } = eachPhase();
  assert.deepEqual(privateState(results, HOST).ballot, { p2: "p0" });
  assert.equal(Object.keys(privateState(results, HOST).allCards).length, PLAYERS.length);
  assert.deepEqual(Object.keys(privateState(results, "p3")), ["card"]);

  const parity = room();
  for (const id of ["p1", "p3", "p4"]) game.setAlive(parity.game, id, false);
  assert.match(privateState(parity, HOST).mayorNote, /Angel/);
  assert.equal(publicState("ABCD", parity).winner, null);
  assert.ok(!("mayorNote" in publicState("ABCD", parity)));
});

test("the mafia see their partners", () => {
  const r = room();
  r.game.cards.p3 = "AC";
  assert.deepEqual(privateState(r, "p0").partners, ["p3"]);
  assert.ok(!("partners" in privateState(r, "p1")));
});
