import crypto from "crypto";
import { driveBots } from "./bots.js";
import * as game from "./game.js";
import { privateState, publicState } from "./views.js";

const MAX_NAME = 40;
const MAX_BOTS_PER_CALL = 20;

const text = (value) => (typeof value === "string" ? value.trim() : "");
export const cleanName = (value, fallback) => text(value).slice(0, MAX_NAME) || fallback;

export function attachSockets(io, store) {
  const memberChannel = (roomId, memberId) => `${roomId}:m:${memberId}`;

  async function broadcast(roomId) {
    try {
      const room = await store.loadRoom(roomId);
      if (!room) return;
      io.to(roomId).emit("state", publicState(roomId, room));
      for (const id of Object.keys(room.members)) {
        io.to(memberChannel(roomId, id)).emit("private", privateState(room, id));
      }
      await store.touch(roomId);
    } catch (err) {
      console.error(`broadcast failed for room ${roomId}:`, err);
    }
  }

  // Member IDs are public, so an ID alone never opens a seat.
  // A person without a token can take a seat back by name, but not the seat of the mayor.
  function findSeat(room, { memberId, seatToken, hostToken, name }) {
    if (hostToken && hostToken === room.meta.hostToken) return room.meta.hostId;
    if (seatToken && Object.hasOwn(room.seats, memberId) && room.seats[memberId] === seatToken) {
      return memberId;
    }
    const wanted = text(name).toLowerCase();
    const match = Object.entries(room.members).find(
      ([id, n]) => id !== room.meta.hostId && n.trim().toLowerCase() === wanted
    );
    return match?.[0] ?? null;
  }

  io.on("connection", (socket) => {
    let mode;
    let joined = null; // { roomId, memberId, isHost }

    // The handler returns an object for the client, and `error` in it reports a refusal.
    // A bad message must not stop the server, so this function catches every error.
    const on = (event, handler) => socket.on(event, async (payload, ack) => {
      const reply = typeof ack === "function" ? ack : () => {};
      try {
        reply(await handler(payload && typeof payload === "object" ? payload : {}));
      } catch (err) {
        console.error(`${event} failed:`, err);
        reply({ error: "Something went wrong. Try again." });
      }
    });

    const onRoom = (event, { hostOnly }, handler) => on(event, async (payload) => {
      if (!joined) return { error: "Join a table first." };
      if (hostOnly && !joined.isHost) return { error: "Only the Mayor can do that." };
      const { roomId, memberId } = joined;
      const error = await store.withLock(roomId, async () => {
        const room = await store.loadRoom(roomId);
        if (!room) return "Table not found. Check the code.";
        return handler(room, payload, { roomId, memberId });
      });
      if (error) return { error };
      broadcast(roomId);
      return { ok: true };
    });

    const onGame = (event, options, action) =>
      onRoom(event, options, async (room, payload, { roomId, memberId }) => {
        if (!room.game) return "No round in progress.";
        const error = action(room.game, payload, memberId);
        if (error) return error;
        driveBots(room.game, room.bots);
        await store.saveGame(roomId, room.game);
        return null;
      });

    async function removeMember(room, roomId, memberId) {
      if (room.game) {
        const error = game.removePlayer(room.game, memberId);
        if (error) return error;
        driveBots(room.game, room.bots);
        await store.saveGame(roomId, room.game);
      }
      await store.removeMember(roomId, room.looks, memberId);
      return null;
    }

    const HOST = { hostOnly: true };
    const ANYONE = { hostOnly: false };

    // A phone that wakes up uses this to find a dead connection.
    on("hi", () => ({ ok: true }));

    on("watch", async (payload) => {
      if (mode) return { error: "Already connected to a table." };
      mode = "watch";
      const roomId = text(payload.roomId).toUpperCase();
      return store.withLock(roomId, async () => {
        const room = await store.loadRoom(roomId);
        if (!room) {
          mode = null;
          return { error: "Table not found. Check the code." };
        }
        socket.join(roomId);
        socket.emit("state", publicState(roomId, room));
        return { ok: true };
      });
    });

    on("join", async (payload) => {
      if (mode === "watch") return { error: "Join on your phone." };
      mode = "join";
      const roomId = text(payload.roomId).toUpperCase();
      const seat = await store.withLock(roomId, async () => {
        const room = await store.loadRoom(roomId);
        if (!room) return null;
        const claim = payload.claimMayor === true;
        if (claim && room.meta.hostId) return { error: "This table already has a Mayor." };
        const memberId = claim ? crypto.randomUUID() : findSeat(room, payload) ?? crypto.randomUUID();
        const name = cleanName(payload.name, room.members[memberId] ?? "Stranger");
        const hostToken = await store.saveMember(roomId, room.looks, memberId, name, claim);
        if (claim) return { memberId, isHost: true, hostToken };
        const isHost = memberId === room.meta.hostId;
        const seatToken = isHost
          ? undefined
          : room.seats[memberId] ?? await store.issueSeatToken(roomId, memberId);
        return { memberId, isHost, seatToken };
      });
      if (!seat) return { error: "Table not found. Check the code." };

      if (seat.error) return seat;

      if (joined) {
        socket.leave(joined.roomId);
        socket.leave(memberChannel(joined.roomId, joined.memberId));
      }
      joined = { roomId, memberId: seat.memberId, isHost: seat.isHost };
      socket.join([roomId, memberChannel(roomId, seat.memberId)]);
      broadcast(roomId);
      return seat;
    });

    onRoom("deal", HOST, async (room, _payload, { roomId }) => {
      const playerIds = Object.keys(room.members).filter((id) => id !== room.meta.hostId);
      const min = game.minPlayersFor(room.settings);
      const max = game.maxPlayersFor(room.settings);
      if (playerIds.length < min) return `Need ${min} players plus the Mayor.`;
      if (playerIds.length > max) return `Too many players. Limit ${max}.`;
      await store.saveGame(roomId, game.newRound(playerIds, room.settings, room.game));
      return null;
    });

    onGame("openNominations", HOST, (g) => game.openNominations(g));
    onGame("closeNominations", HOST, (g) => game.closeNominations(g));
    onGame("closeRunoff", HOST, (g) => game.closeRunoff(g));
    onGame("callVote", HOST, (g) => game.callVote(g));
    onGame("closeVote", HOST, (g) => game.closeVote(g));
    onGame("revote", HOST, (g) => game.revote(g));
    onGame("reveal", HOST, (g) => game.reveal(g));
    onGame("setAlive", HOST, (g, { memberId, alive }) => game.setAlive(g, memberId, alive));

    onGame("nominate", ANYONE, (g, { picks }, me) => game.nominate(g, me, picks));
    onGame("runoffPick", ANYONE, (g, { picks }, me) => game.pickInRunoff(g, me, picks));
    onGame("vote", ANYONE, (g, { accusedId }, me) => game.vote(g, me, accusedId));

    onRoom("addBots", HOST, async (room, { count }, { roomId }) => {
      if (!room.isTest) return "Bots need a test table.";
      const max = game.maxPlayersFor(room.settings);
      const free = max - (Object.keys(room.members).length - 1);
      if (free <= 0) return `Table full. Limit ${max} players.`;
      const wanted = Math.max(1, Math.min(MAX_BOTS_PER_CALL, Math.floor(Number(count)) || 1));
      const names = Array.from(
        { length: Math.min(wanted, free) },
        (_, i) => `Bot ${room.bots.size + i + 1}`
      );
      await store.addBots(roomId, room.looks, names);
      return null;
    });

    onRoom("leave", ANYONE, (room, _payload, { roomId, memberId }) =>
      memberId === room.meta.hostId
        ? "The Mayor can't leave the table."
        : removeMember(room, roomId, memberId));

    onRoom("dropMember", HOST, async (room, { memberId }, { roomId }) => {
      if (memberId === room.meta.hostId) return "You can't remove yourself.";
      if (!Object.hasOwn(room.members, memberId)) return "Player not found.";
      const error = await removeMember(room, roomId, memberId);
      if (error) return error;
      io.to(memberChannel(roomId, memberId)).emit("kicked");
      return null;
    });

    onRoom("settings", HOST, async (room, { settings }, { roomId }) => {
      const next = { ...room.settings };
      for (const rule of Object.keys(game.defaultSettings())) {
        if (typeof settings?.[rule] === "boolean") next[rule] = settings[rule];
      }
      await store.saveSettings(roomId, next);
      return null;
    });
  });
}
