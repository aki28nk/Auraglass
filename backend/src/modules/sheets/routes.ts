import type { FastifyPluginAsync } from "fastify";

export const registerSheetRoutes: FastifyPluginAsync = async (app) => {
  app.get("/workbooks", async () => ({ ok: true, data: { items: [] } }));
  app.post("/workbooks", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Create workbook scaffold only" } }));
  app.get("/:sheetId", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Get sheet scaffold only" } }));
  app.post("/:sheetId/rows", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Add row scaffold only" } }));
  app.patch("/:sheetId/cells", async () => ({ ok: false, error: { code: "NOT_IMPLEMENTED", message: "Update cells scaffold only" } }));
  app.post("/:sheetId/formula/validate", async () => ({ ok: true, data: { valid: true, normalized: null, warnings: [] } }));
};
