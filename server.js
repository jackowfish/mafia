import { createApp } from "./src/app.js";

const PORT = Number(process.env.PORT || 3000);
const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";
const TEST_PIN = process.env.TEST_PIN ?? "SPEAKEASY";

const { server } = createApp({ redisUrl: REDIS_URL, testPin: TEST_PIN });
server.listen(PORT, () => console.log(`mafia listening on :${PORT}`));
