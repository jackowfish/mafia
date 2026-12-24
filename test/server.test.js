import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import { io } from "socket.io-client";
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
    assert.deepEqual(await ann.send(event), { error: "host only" });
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
