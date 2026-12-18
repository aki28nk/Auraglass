# AkiToolkit Architecture Notes (Scaffold)

## Frontend
- **Shell**: `AppShell` provides adaptive nav (desktop rail, tablet rail, mobile bottom pill nav + AI orb).
- **Design tokens**: `styles/tokens.css` centralizes curvature, blur/opacity, theme palettes, shadows, motion.
- **Modules**: page-level placeholders for Dashboard, Tasks, Time, Notes, Sheets, Finance, Settings.
- **State (planned)**: Zustand for local UI state, TanStack Query for server state + optimistic updates, Dexie/IndexedDB for offline queue/cache.

## Backend
- Fastify + TypeScript route modules by domain.
- Prisma schema models all core entities with `updatedAt` + `version` for sync/conflict handling.
- Sync endpoints (`/api/sync/pull`, `/api/sync/push`) and WS channel (`/ws`) scaffolded.
- AI proxy routes scaffolded with tool definition exposure and confirmation endpoint.

## Shared
- `shared/src/contracts.ts`: domain types and API envelope types.
- `shared/src/ai-tools.ts`: tool names, descriptions, confirmation flags, input schema contracts.

## Reliability / Safety Priorities (next implementation)
- AuthN/AuthZ (JWT + refresh rotation + per-user row checks).
- Zod validation on all request bodies and AI tool payloads.
- Safe spreadsheet formula parser (tokenize -> AST -> evaluate), no `eval`.
- Integer minor-unit money arithmetic and transactional balance updates.
- Offline mutation queue with idempotent `clientMutationId` replay.
- Tests for formula engine, money math, timers, sync conflicts, and auth isolation.
