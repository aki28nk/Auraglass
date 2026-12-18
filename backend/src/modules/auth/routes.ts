import type { FastifyPluginAsync } from "fastify";

export const registerAuthRoutes: FastifyPluginAsync = async (app) => {
  app.post("/register", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Auth register scaffold only" } }));
  app.post("/login", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Auth login scaffold only" } }));
  app.post("/refresh", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Token refresh scaffold only" } }));
  app.post("/logout", async () => ({ ok: true, data: { loggedOut: true } }));
  app.get("/me", async () => ({ ok: true, data: { id: "demo-user", email: "demo@auraglass.app", name: "Demo User" } }));
};
