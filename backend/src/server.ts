import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import { registerAuthRoutes } from "./modules/auth/routes.js";
import { registerTaskRoutes } from "./modules/tasks/routes.js";
import { registerNoteRoutes } from "./modules/notes/routes.js";
import { registerSheetRoutes } from "./modules/sheets/routes.js";
import { registerFinanceRoutes } from "./modules/finance/routes.js";
import { registerTimeRoutes } from "./modules/time/routes.js";
import { registerCustomizationRoutes } from "./modules/customization/routes.js";
import { registerAiRoutes } from "./modules/ai/routes.js";
import { registerSyncRoutes, registerSyncSocket } from "./modules/sync/routes.js";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173",
  credentials: true,
});

await app.register(websocket);

app.get("/health", async () => ({ ok: true, service: "akitoolkit-backend" }));

await app.register(registerAuthRoutes, { prefix: "/api/auth" });
await app.register(registerTaskRoutes, { prefix: "/api/tasks" });
await app.register(registerNoteRoutes, { prefix: "/api/notes" });
await app.register(registerSheetRoutes, { prefix: "/api/sheets" });
await app.register(registerFinanceRoutes, { prefix: "/api/finance" });
await app.register(registerTimeRoutes, { prefix: "/api/time" });
await app.register(registerCustomizationRoutes, { prefix: "/api/customization" });
await app.register(registerAiRoutes, { prefix: "/api/ai" });
await app.register(registerSyncRoutes, { prefix: "/api/sync" });
await registerSyncSocket(app);

const port = Number(process.env.PORT ?? 4000);
const host = "0.0.0.0";

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
