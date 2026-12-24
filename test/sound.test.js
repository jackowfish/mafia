import assert from "node:assert/strict";
import { test } from "node:test";
import { chooseLine, cues, music, reminder } from "../public/js/tv/sound.js";

const lobby = { phase: "lobby", members: [], hasMayor: false, minPlayers: 4, round: 0 };
const table = { phase: "table", round: 1, winner: null };
const nominations = { ...table, phase: "nominating", nomsIn: 0, nomsTotal: 5 };
const runoff = { ...table, phase: "runoff", runoff: { attempt: 1, candidates: ["a", "b"], picksIn: 0 } };
const trial = { ...table, phase: "trial" };
const vote = { ...table, phase: "verdict", votesIn: 0, votersTotal: 3 };
const tie = { ...table, phase: "results", verdict: { hung: true } };
const hang = { ...table, phase: "results", verdict: { hung: false, condemnedId: "a" } };
const reveal = { ...table, phase: "reveal", winner: "town", allCards: {} };

test("loads and reconnects select the public score alone, duplicate states do nothing", () => {
  for (const [state, track] of [
    [lobby, "desert"], [table, "night"], [nominations, "nominations"], [runoff, "runoff"],
    [trial, null], [vote, "sundown"], [tie, "hung"], [hang, null], [reveal, "reveal"],
    [{ ...hang, winner: "town" }, "town"], [{ ...table, winner: "mafia" }, "mafia"],
  ]) {
    assert.equal(music(state), track);
    assert.deepEqual(cues(state, null), { reset: true });
    assert.deepEqual(cues(state, { ...state }), {});
  }
});

test("only fresh tables welcome, new seats coalesce, ready takes priority", () => {
  assert.deepEqual(cues(lobby, null, true), { reset: true, line: "open" });
  const seated = { ...lobby, members: [1, 2, 3, 4].map(id => ({ id })) };
  assert.deepEqual(cues(seated, lobby), { effect: "join", line: "join" });
  const ready = { ...seated, hasMayor: true };
  assert.deepEqual(cues(ready, seated), { effect: "join", line: "ready" });
  assert.deepEqual(cues(ready, lobby), { effect: "join", line: "ready" });
  assert.deepEqual(cues(lobby, seated), {});
  assert.deepEqual(cues({ ...lobby, members: [{ isHost: true }] }, lobby), {});
});

test("phase changes replace earlier cues, including revotes and redeals", () => {
  for (const [before, after, line, effect] of [
    [lobby, table, "deal", "deal"],
    [table, nominations, "nominate", "open"],
    [nominations, runoff, "runoff"],
    [runoff, trial, "trial", "trial"],
    [trial, vote, "vote"],
    [vote, tie, "tie", "tie"],
    [tie, vote, "vote"],
    [vote, hang, "hang", "hang"],
    [hang, reveal, "reveal"],
    [reveal, { ...table, round: 2 }, "again", "deal"],
  ]) {
    assert.deepEqual(cues(after, before), { reset: true, line, ...(effect && { effect }) });
  }
});

test("public count increases play one hit, a changed runoff starts a new prompt", () => {
  const next = changes => ({ ...runoff, runoff: { ...runoff.runoff, ...changes } });
  for (const [before, after, effect] of [
    [nominations, { ...nominations, nomsIn: 4 }, "point"],
    [runoff, next({ picksIn: 3 }), "point"],
    [vote, { ...vote, votesIn: 2 }, "vote"],
  ]) {
    assert.deepEqual(cues(after, before), { effect });
    assert.deepEqual(cues(before, after), {});
  }
  assert.deepEqual(cues(next({ candidates: ["b", "c"] }), runoff), { reset: true, line: "runoff" });
});

test("only the last outstanding nomination or ballot can prompt a reminder", () => {
  assert.equal(reminder({ ...nominations, nomsIn: 4 }), "waiting");
  assert.equal(reminder({ ...vote, votesIn: 2 }), "last");
  for (const state of [table, runoff, vote, nominations, { ...vote, votesIn: 2, winner: "town" }]) {
    assert.equal(reminder(state), undefined);
  }
});

test("night changes stay silent, every hanging uses the same trapdoor, wins override lines", () => {
  for (const alive of [true, false]) {
    const next = { ...table, members: [{ id: "a", alive }], mafiaCount: 2 };
    assert.deepEqual(cues(next, table), {});
    assert.equal(music(next), "night");
  }
  for (const winner of ["mafia", "town"]) {
    assert.deepEqual(cues({ ...table, winner }, table), { reset: true, line: winner });
    assert.deepEqual(cues({ ...hang, winner }, vote), { reset: true, line: winner, effect: "hang" });
    assert.deepEqual(cues({ ...hang, winner }, hang), { reset: true, line: winner });
    assert.deepEqual(cues({ ...reveal, winner }, { ...hang, winner }), { reset: true, line: "reveal" });
  }
});

test("a table hears an introduction once, then only different short lines", () => {
  const intro = { moment: "join", id: "welcome", first: true, duration: 2.5 };
  const short = { moment: "join", id: "hello", duration: 1 };
  const other = { ...short, id: "howdy" };
  const lines = [short, { ...intro, moment: "ready" }, intro, other];
  assert.equal(chooseLine(lines, "join"), intro);
  assert.equal(chooseLine(lines, "join", short.id), other);
  assert.equal(chooseLine(lines, "join", other.id), short);
  assert.equal(chooseLine([intro, short], "join", intro.id), short);
  assert.equal(chooseLine([intro], "join", intro.id), undefined);
  assert.equal(chooseLine([short], "join"), short);
  assert.equal(chooseLine([], "join"), undefined);
});

test("only the first deal, trial and nomination lines may run over 2.5 seconds", () => {
  for (const moment of ["deal", "trial", "nominate", "again", "vote", "runoff"]) {
    const long = { moment, id: "long", duration: 3 };
    const first = { ...long, first: true };
    const short = { moment, id: "short", duration: 1 };
    const allowed = ["deal", "trial", "nominate"].includes(moment);
    assert.equal(chooseLine([first, short], moment), allowed ? first : short);
    assert.equal(chooseLine([long], moment), undefined);
    assert.equal(chooseLine([first], moment, short.id), undefined);
  }
});

test("repeat-only lines require a second attempt or a narrower tie in the same trial", () => {
  const repeat = { moment: "runoff", id: "still-tied", repeat: true, duration: 2 };
  const normal = { moment: "runoff", id: "pick", duration: 1 };
  const lines = [normal, repeat];
  const wider = { ...runoff, runoff: { ...runoff.runoff, candidates: ["a", "b", "c"] } };
  const retry = { ...runoff, runoff: { ...runoff.runoff, attempt: 2 } };
  for (const [before, after] of [[runoff, retry], [wider, runoff]]) {
    const cue = cues(after, before);
    assert.deepEqual(cue, { reset: true, line: "runoff", repeat: true });
    assert.equal(chooseLine(lines, cue.line, normal.id, cue.repeat), repeat);
  }
  const initial = cues(runoff, nominations);
  assert.equal(chooseLine(lines, initial.line, undefined, initial.repeat), normal);
  assert.equal(chooseLine(lines, initial.line, normal.id, initial.repeat), undefined);
});
