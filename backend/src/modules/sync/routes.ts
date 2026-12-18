import type { FastifyPluginAsync, FastifyInstance } from "fastify";

export const registerSyncRoutes: FastifyPluginAsync = async (app) => {
  // Pull changes since cursor/timestamp
  app.get("/pull", async () => ({ ok: true, data: { events: [], nextCursor: null } }));

  // Push local mutation batch (offline queue replay)
  app.post("/push", async () => ({
    ok: true,
    data: { accepted: [], conflicts: [], note: "Sync push scaffold. Implement version checks + merge rules." }
  }));
};

export async function registerSyncSocket(app: FastifyInstance) {
  app.get("/ws", { websocket: true }, (socket) => {
    socket.send(JSON.stringify({ type: "sync.hello", data: { message: "AkiToolkit sync socket connected" } }));
    socket.on("message", (raw) => {
      // Echo scaffold; real impl should authenticate and fan out per-user events.
      socket.send(JSON.stringify({ type: "sync.echo", data: { received: raw.toString() } }));
    });
  });
}
