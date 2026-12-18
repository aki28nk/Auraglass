import type { FastifyPluginAsync } from "fastify";

export const registerNoteRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", async () => ({ ok: true, data: { items: [], note: "Notes list scaffold" } }));
  app.post("/", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Create note scaffold only" } }));
  app.get("/:id", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Get note scaffold only" } }));
  app.patch("/:id", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Update note scaffold only" } }));
  app.get("/search", async () => ({ ok: true, data: { items: [] } }));
};
