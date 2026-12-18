import type { FastifyPluginAsync } from "fastify";

export const registerCustomizationRoutes: FastifyPluginAsync = async (app) => {
  app.get("/settings", async () => ({
    ok: true,
    data: {
      themePreset: "frosted-light",
      accentColor: "#7c8cff",
      blurIntensity: 24,
      cardOpacity: 72,
      borderGlow: 35,
      curvature: "extra-curvy",
      density: "balanced"
    }
  }));
  app.patch("/settings", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Update settings scaffold only" } }));
  app.get("/dashboard-layouts", async () => ({ ok: true, data: { items: [] } }));
};
