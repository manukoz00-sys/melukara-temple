import { Pool } from "pg";
import { createApp, initialize } from "./temple.ts";

const { DATABASE_URL, ADMIN_PASSWORD, PORT } = process.env;
if (!DATABASE_URL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 16)
  throw new Error(
    "Set DATABASE_URL and ADMIN_PASSWORD (at least 16 characters).",
  );
const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 10000,
});
pool.on("error", () => console.error("Database connection lost."));
await initialize(pool);
const app = createApp(
  pool,
  ADMIN_PASSWORD,
  !!process.env.RENDER || process.env.NODE_ENV === "production",
);
const server = app.listen(Number(PORT || 3000), "0.0.0.0", () =>
  console.log("Temple website ready."),
);
process.on("SIGTERM", () => server.close(() => void pool.end()));
