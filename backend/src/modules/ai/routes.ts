import type { FastifyPluginAsync } from "fastify";
import { AI_TOOL_DEFINITIONS } from "@akitoolkit/shared";

export const registerAiRoutes: FastifyPluginAsync = async (app) => {
  app.get("/tools", async () => ({ ok: true, data: { items: AI_TOOL_DEFINITIONS } }));

  app.post("/chat", async () => ({
    ok: true,
    data: {
      message: "AI proxy scaffold active. Configure AI_API_KEY and implement provider adapter + tool executor.",
      proposals: []
    }
  }));

  // Confirmation gate for destructive/financial actions
  app.post("/actions/:id/confirm", async (req) => {
    const { id } = req.params as { id: string };
    return { ok: false, error: { code: "NOT_IMPLEMENTED", message: `Action confirmation scaffold only (${id})` } };
  });
};
