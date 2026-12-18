import type { FastifyPluginAsync } from "fastify";

export const registerTimeRoutes: FastifyPluginAsync = async (app) => {
  app.get("/presets", async () => ({ ok: true, data: { items: [] } }));
  app.post("/presets", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Create preset scaffold only" } }));
  app.get("/pomodoro/sessions", async () => ({ ok: true, data: { items: [] } }));
  app.post("/pomodoro/sessions", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Create pomodoro session scaffold only" } }));
  app.get("/alarms", async () => ({ ok: true, data: { items: [] } }));
};
