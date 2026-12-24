import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import { io } from "socket.io-client";
import Redis from "ioredis";
import { createApp } from "../src/app.js";

const REDIS_URL = process.env.TEST_REDIS_URL;
const PIN = "BACKROOM";
const skip = REDIS_URL ? false : "TEST_REDIS_URL is not set";

let app;
let url;
const sockets = [];

before(async () => {
  if (skip) return;
  app = createApp({ redisUrl: REDIS_URL, testPin: PIN });
  app.server.listen(0, "127.0.0.1");
  await once(app.server, "listening");
  url = `http://127.0.0.1:${app.server.address().port}`;
});

after(async () => {
  for (const socket of sockets) socket.close();
  await app?.close();
});

const post = (body) => fetch(`${url}/api/rooms`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

function connect() {
  const socket = io(url, { forceNew: true, transports: ["websocket"] });
  sockets.push(socket);
  const client = {
    socket,
    state: null,
    secret: null,
    send: (event, payload = {}) => socket.timeout(3000).emitWithAck(event, payload),
    async until(check) {
      for (let i = 0; i < 150; i++) {
        if (check(client)) return;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      assert.fail(`no match for ${check}`);
    },
  };
  socket.on("state", (s) => { client.state = s; });
  socket.on("private", (p) => { client.secret = p; });
  return client;
}

async function openTable(body = { name: "May" }) {
  const room = await (await post(body)).json();
  const host = connect();
  const seat = await host.send("join", { roomId: room.roomId, hostToken: room.hostToken, name: "May" });
  assert.equal(seat.isHost, true);
  return { ...room, host };
}

async function dealtTable() {
  const table = await openTable();
  const players = [];
  for (const name of ["Ann", "Bo", "Cy", "Di"]) {
    const player = connect();
    player.seat = await player.send("join", { roomId: table.roomId, name });
    players.push(player);
  }
  assert.deepEqual(await table.host.send("deal"), { ok: true });
  await players[3].until((c) => c.secret?.card);
  return { ...table, players };
}

test("the test table opens only with the pin", { skip }, async () => {
  assert.equal((await post({ name: "x", test: true, pin: "nope" })).status, 403);
  assert.equal((await post({ name: "x", test: true })).status, 403);
  const res = await post({ name: "x", test: true, pin: PIN.toLowerCase() });
  assert.match((await res.json()).roomId, /^TEST-/);
});

test("a public member ID doesn't open the seat of the mayor or a player", { skip }, async () => {
  const { roomId, hostId, players } = await dealtTable();
  for (const memberId of [hostId, players[0].seat.memberId]) {
    for (const seatToken of [undefined, "wrong", players[1].seat.seatToken]) {
      const spy = connect();
      const seat = await spy.send("join", { roomId, memberId, seatToken, name: `Spy ${sockets.length}` });
      assert.notEqual(seat.memberId, memberId);
      assert.equal(seat.isHost, false);
      await spy.until((c) => c.secret);
      assert.deepEqual(spy.secret, { card: null });
    }
  }
});

test("the name of the mayor doesn't open the seat of the mayor", { skip }, async () => {
  const { roomId, hostId } = await dealtTable();
  const spy = connect();
  const seat = await spy.send("join", { roomId, name: "May" });
  assert.notEqual(seat.memberId, hostId);
});

test("a seat token opens the same seat, also with a new name", { skip }, async () => {
  const { roomId, players: [ann] } = await dealtTable();
  const phone = connect();
  const seat = await phone.send("join", { roomId, ...ann.seat, name: "Annie" });
  assert.deepEqual(seat, ann.seat);
  await phone.until((c) => c.secret?.card);
  assert.deepEqual(phone.secret.card, ann.secret.card);
});

test("a player without a token takes their seat back by name", { skip }, async () => {
  const { roomId, players: [ann] } = await dealtTable();
  const phone = connect();
  const seat = await phone.send("join", { roomId, name: " ann " });
  assert.deepEqual(seat, ann.seat);
});

test("a player can't use the controls of the mayor", { skip }, async () => {
  const { players: [ann] } = await dealtTable();
  for (const event of ["deal", "openNominations", "reveal", "setAlive", "settings", "dropMember"]) {
    assert.deepEqual(await ann.send(event), { error: "Only the Mayor can do that." });
  }
});

test("bad messages don't stop the server", { skip }, async () => {
  const { socket, send } = connect();
  for (const payload of [null, 7, "x", [], { roomId: 5 }, { roomId: {}, name: 3 }]) {
    socket.emit("join", payload);
    socket.emit("join", payload, "not a function");
    assert.ok((await send("join", payload)).error);
  }
  assert.equal((await fetch(`${url}/health`)).status, 200);
});

test("votes that arrive together all count", { skip }, async () => {
  const { host, players } = await dealtTable();
  await host.send("openNominations");
  const ids = players.map((p) => p.seat.memberId);
  const results = await Promise.all(players.map((p, i) =>
    p.send("nominate", { picks: i === 0 ? [ids[1], ids[2]] : [ids[0], ids[i === 1 ? 2 : 1]] })));
  assert.ok(results.every((r) => r.ok));
  await host.until((c) => c.state.phase !== "nominating");
});

test("one person can play a test table to the end", { skip }, async () => {
  const { host } = await openTable({ name: "May", test: true, pin: PIN });
  // With the angel, the last two players can be alive with no winner and no legal nomination.
  await host.send("settings", { settings: { angelEnabled: false } });
  await host.send("addBots", { count: 7 });
  await host.send("deal");
  await host.until((c) => c.state.phase === "table");
  while (!host.state.winner) {
    assert.deepEqual(await host.send("openNominations"), { ok: true });
    await host.until((c) => c.state.phase === "trial");
    assert.deepEqual(await host.send("callVote"), { ok: true });
    await host.until((c) => c.state.phase === "results");
  }
  await host.send("reveal");
  await host.until((c) => c.state.phase === "reveal");
  assert.equal(Object.keys(host.state.allCards).length, 7);
});

test("a TV opens an empty table and only one phone can claim it", { skip }, async () => {
  const table = await (await fetch(`${url}/api/tables`, { method: "POST" })).json();
  assert.deepEqual(Object.keys(table), ["roomId"]);
  const tv = connect();
  assert.deepEqual(await tv.send("watch", table), { ok: true });
  await tv.until(c => c.state);
  assert.deepEqual(tv.state.members, []);
  assert.equal(tv.state.hasMayor, false);
  assert.ok((await tv.send("join", { ...table, claimMayor: true })).error);
  const player = connect();
  const seat = await player.send("join", { ...table, name: "Lee" });
  assert.equal(seat.isHost, false);
  assert.ok((await player.send("deal")).error);
  const claims = await Promise.all(["Ann", "Bo"].map(name =>
    connect().send("join", { ...table, name, claimMayor: true })));
  assert.equal(claims.filter(c => c.error).length, 1);
  const winner = claims.find(c => c.isHost);
  assert.ok(winner.hostToken);
  const returning = connect();
  const mayor = await returning.send("join", { ...table, hostToken: winner.hostToken });
  assert.equal(mayor.memberId, winner.memberId);
  assert.equal(mayor.isHost, true);
  await tv.until(c => c.state.hasMayor);
  assert.equal(tv.state.members.length, 2);
  assert.equal(tv.secret, null);
  assert.ok((await returning.send("watch", table)).error);
});

test("watchers only receive public snapshots from lobby through reveal", { skip }, async () => {
  const { host, roomId } = await openTable();
  const tv = connect();
  const events = [];
  tv.socket.onAny((event, data) => events.push({ event, data }));
  assert.deepEqual(await tv.send("watch", { roomId }), { ok: true });
  for (const event of ["deal", "leave", "settings", "vote", "nominate", "runoffPick", "reveal", "addBots"]) {
    assert.deepEqual(await tv.send(event), { error: "Join a table first." });
  }
  const players = Array.from({ length: 4 }, connect);
  const ids = [];
  for (const [i, p] of players.entries()) {
    ids.push((await p.send("join", { roomId, name: "P" + i })).memberId);
  }
  const phase = name => tv.until(c => c.state.phase === name);
  await host.send("deal");
  await phase("table");
  await host.until(c => c.secret?.allCards);
  for (const [memberId, card] of Object.entries(host.secret.allCards)) {
    if (["town", "sheriff"].includes(card.role)) await host.send("setAlive", { memberId, alive: false });
  }
  await host.until(c => c.secret.mayorNote);
  for (const memberId of ids) await host.send("setAlive", { memberId, alive: true });
  await host.send("openNominations");
  await phase("nominating");
  for (const [i, p] of players.entries()) {
    await p.send("nominate", { picks: [ids[(i + 1) % 4], ids[(i + 2) % 4]] });
  }
  await phase("runoff");
  await players[0].send("runoffPick", { picks: [ids[1], ids[2]] });
  await host.send("closeRunoff");
  await phase("trial");
  await host.send("callVote");
  await phase("verdict");
  await players[0].send("vote", { accusedId: ids[1] });
  await host.send("closeVote");
  await phase("results");
  await host.until(c => c.secret.ballot);
  await host.send("reveal");
  await phase("reveal");
  assert.equal(Object.keys(tv.state.allCards).length, 4);
  for (const { event, data } of events) {
    assert.equal(event, "state");
    assert.doesNotMatch(JSON.stringify(data), /token|ballot|mayorNote|"votes"|"picks"|"nominations"/i);
    if (data.phase !== "reveal") assert.doesNotMatch(JSON.stringify(data), /"role"|"card"|"allCards"/);
  }
});

test("people and bots keep distinct looks across drops, renames and deals", { skip }, async () => {
  const { host, roomId } = await openTable({ name: "May", test: true, pin: PIN });
  const player = connect();
  const seat = await player.send("join", { roomId, name: "Lee" });
  await host.send("addBots", { count: 20 });
  await host.until(c => c.state.members.length === 22);
  const looks = new Map(host.state.members.map(m => [m.id, m.look]));
  await host.send("dropMember", { memberId: host.state.members.find(m => m.isBot).id });
  await host.send("addBots", { count: 10 });
  await player.send("join", { roomId, ...seat, name: "Lou" });
  await host.send("deal");
  await host.until(c => c.state.phase === "table");
  assert.equal(new Set(host.state.members.map(m => m.look)).size, 31);
  for (const m of host.state.members) {
    assert.ok(Number.isInteger(m.look) && m.look >= 0 && m.look < 48);
    if (looks.has(m.id)) assert.equal(m.look, looks.get(m.id));
  }
});

test("rooms from before portraits retain their seats and hands", { skip }, async () => {
  const { roomId, players: [ann] } = await dealtTable();
  const redis = new Redis(REDIS_URL);
  try {
    await redis.hdel(`room:${roomId}:meta`, "looks");
    const tv = connect();
    await tv.send("watch", { roomId });
    await tv.until(c => c.state);
    const before = tv.state.members.map(m => m.look);
    assert.equal(new Set(before).size, 5);
    const phone = connect();
    assert.deepEqual(await phone.send("join", { roomId, ...ann.seat }), ann.seat);
    await phone.until(c => c.secret?.card);
    assert.deepEqual(phone.secret.card, ann.secret.card);
    assert.deepEqual(phone.state.members.map(m => m.look), before);
  } finally {
    redis.disconnect();
  }
});
