import type { FastifyPluginAsync } from "fastify";

export const registerFinanceRoutes: FastifyPluginAsync = async (app) => {
  app.get("/accounts", async () => ({ ok: true, data: { items: [] } }));
  app.post("/transactions", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Create transaction scaffold only" } }));
  app.get("/transactions", async () => ({ ok: true, data: { items: [] } }));
  app.get("/budgets", async () => ({ ok: true, data: { items: [] } }));
  app.get("/analytics/summary", async () => ({ ok: true, data: { incomeMinor: 0, expenseMinor: 0, netMinor: 0 } }));
};
