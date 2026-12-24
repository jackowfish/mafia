import crypto from "crypto";
import { defaultSettings } from "./game.js";

const TTL_SECONDS = 60 * 60 * 24;
const LOCK_MS = 5000;
const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const RELEASE_LOCK =
  "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

const newCode = () =>
  Array.from({ length: 4 }, () => CODE_LETTERS[crypto.randomInt(CODE_LETTERS.length)]).join("");
const newToken = () => crypto.randomBytes(16).toString("hex");

// A normal code has no hyphen, so a test code can never match one.
const isTestRoom = (roomId) => roomId.startsWith("TEST-");
const key = (roomId, part) => `${isTestRoom(roomId) ? "testroom" : "room"}:${roomId}:${part}`;

export function createStore(redis) {
  async function touch(roomId) {
    const parts = ["meta", "members", "seats", "game", "bots"];
    await Promise.all(parts.map((part) => redis.expire(key(roomId, part), TTL_SECONDS)));
  }

  return {
    touch,

    async createRoom(hostName, isTest) {
      let roomId;
      do {
        roomId = isTest ? `TEST-${newCode()}` : newCode();
      } while (await redis.exists(key(roomId, "meta")));
      const hostId = crypto.randomUUID();
      const hostToken = newToken();
      await redis.hset(key(roomId, "meta"), {
        hostId,
        hostToken,
        settings: JSON.stringify(defaultSettings()),
        createdAt: Date.now().toString(),
      });
      await redis.hset(key(roomId, "members"), hostId, hostName);
      await touch(roomId);
      return { roomId, hostId, hostToken };
    },

    async loadRoom(roomId) {
      const [meta, members, seats, game, bots] = await Promise.all([
        redis.hgetall(key(roomId, "meta")),
        redis.hgetall(key(roomId, "members")),
        redis.hgetall(key(roomId, "seats")),
        redis.get(key(roomId, "game")),
        redis.smembers(key(roomId, "bots")),
      ]);
      if (!meta.hostToken) return null;
      return {
        meta,
        members,
        seats, // memberId -> secret token
        game: game ? JSON.parse(game) : null,
        settings: JSON.parse(meta.settings),
        bots: new Set(bots),
        isTest: isTestRoom(roomId),
      };
    },

    saveGame: (roomId, game) =>
      redis.set(key(roomId, "game"), JSON.stringify(game), "EX", TTL_SECONDS),

    saveSettings: (roomId, settings) =>
      redis.hset(key(roomId, "meta"), "settings", JSON.stringify(settings)),

    async saveMember(roomId, memberId, name) {
      await redis.hset(key(roomId, "members"), memberId, name);
    },

    async issueSeatToken(roomId, memberId) {
      const token = newToken();
      await redis.hset(key(roomId, "seats"), memberId, token);
      return token;
    },

    async addBots(roomId, names) {
      const members = Object.fromEntries(names.map((name) => [crypto.randomUUID(), name]));
      await redis.hset(key(roomId, "members"), members);
      await redis.sadd(key(roomId, "bots"), ...Object.keys(members));
    },

    async removeMember(roomId, memberId) {
      await Promise.all([
        redis.hdel(key(roomId, "members"), memberId),
        redis.hdel(key(roomId, "seats"), memberId),
        redis.srem(key(roomId, "bots"), memberId),
      ]);
    },

    // Each action reads, changes and saves the room, on more than one replica.
    // Without the lock, two actions at the same time can lose a vote.
    async withLock(roomId, fn) {
      const lockKey = key(roomId, "lock");
      const token = newToken();
      const deadline = Date.now() + LOCK_MS;
      while (!(await redis.set(lockKey, token, "PX", LOCK_MS, "NX"))) {
        if (Date.now() > deadline) throw new Error("lock timeout");
        await new Promise((resolve) => setTimeout(resolve, 15));
      }
      try {
        return await fn();
      } finally {
        redis.eval(RELEASE_LOCK, 1, lockKey, token).catch(() => {});
      }
    },
  };
}
