import { join } from "node:path";
import { cwd } from "node:process";

import { serve } from "@hono/node-server";
import dotenv from "dotenv";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

import { setupCron } from "./cron/cleanup";
import { reportRoute } from "./routes/report";
import { sourceMapRoute } from "./routes/source-map";
import { setupWorkers } from "./workers";

dotenv.config({ path: join(cwd(), "../../", ".env") });

const app = new Hono();

// Middleware
app.use("*", logger());
app.use("*", cors());

// Routes
app.route("/", reportRoute);
app.route("/sourceMap", sourceMapRoute);

// Health check
app.get("/health", (c) => c.json({ status: "ok" }));

// Start workers & cron
const workers = setupWorkers();
setupCron();

const port = 6660;

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`🚀 Hono server listening on port ${info.port}`);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("Shutting down...");
  await Promise.all(workers.map((w) => w.close()));
  process.exit(0);
});
