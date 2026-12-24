import http from "http";
import { fileURLToPath } from "url";
import { createAdapter } from "@socket.io/redis-adapter";
import express from "express";
import Redis from "ioredis";
import { Server } from "socket.io";
import { attachSockets, cleanName } from "./sockets.js";
import { createStore } from "./store.js";

const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));

export function createApp({ redisUrl, testPin }) {
  const redisOptions = { maxRetriesPerRequest: null, enableReadyCheck: true };
  const redis = new Redis(redisUrl, redisOptions);
  const pub = new Redis(redisUrl, redisOptions);
  const sub = pub.duplicate();
  const clients = { redis, pub, sub };
  for (const [name, client] of Object.entries(clients)) {
    client.on("error", (err) => console.error(`[${name}] redis error:`, err.message));
  }

  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, { adapter: createAdapter(pub, sub) });
  const store = createStore(redis);

  app.use(express.json());
  app.get("/health", (_req, res) => res.type("text/plain").send("ok"));
  app.get("/tv", (_req, res) => res.sendFile("tv.html", { root: PUBLIC_DIR }));
  app.use(express.static(PUBLIC_DIR));

  app.post("/api/tables", async (_req, res) => {
    try {
      res.json(await store.createRoom());
    } catch (err) {
      console.error("create table failed:", err);
      res.status(500).json({ error: "Something went wrong. Try again." });
    }
  });

  app.post("/api/rooms", async (req, res) => {
    const { name, test, pin } = req.body ?? {};
    // Only the server knows the pin, so the page gives no sign that test tables exist.
    if (test && (!testPin || String(pin).trim().toUpperCase() !== testPin.toUpperCase())) {
      return res.status(403).json({ error: "Table not found." });
    }
    try {
      res.json(await store.createRoom(cleanName(name, "Mayor"), !!test));
    } catch (err) {
      console.error("create room failed:", err);
      res.status(500).json({ error: "Something went wrong. Try again." });
    }
  });

  attachSockets(io, store);

  async function close() {
    await io.close();
    for (const client of Object.values(clients)) client.disconnect();
  }

  return { server, close };
}
