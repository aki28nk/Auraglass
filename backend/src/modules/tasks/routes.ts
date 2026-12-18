import type { FastifyPluginAsync } from "fastify";

export const registerTaskRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", async () => ({ ok: true, data: { items: [], note: "Tasks list scaffold" } }));
  app.post("/", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Create task scaffold only" } }));
  app.patch("/:id", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Update task scaffold only" } }));
  app.post("/:id/complete", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Complete task scaffold only" } }));
  app.get("/views/today", async () => ({ ok: true, data: { items: [] } }));
  app.get("/views/upcoming", async () => ({ ok: true, data: { items: [] } }));
};
