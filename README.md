# AkiToolkit (Foundation Scaffold)

Adaptive all-in-one productivity, sheets, accounting, and AI workspace.

This repository is a **production-oriented foundation scaffold** for the AkiToolkit master spec. It includes:
- Monorepo structure (`frontend`, `backend`, `shared`)
- Full Prisma schema covering core modules, customization, sync metadata, and AI logs
- REST/WebSocket/AI tool-call contract specs
- Frontend design-system tokens + adaptive shell skeleton (phone/tablet/desktop)
- Backend module route skeletons
- Seed script with realistic sample data
- Setup and troubleshooting notes

> Note: This is a scaffold, not a complete feature-complete product build. It is designed to be a solid starting point for full implementation.

## Tech Stack (scaffold)
- **Frontend**: React + Vite + TypeScript, Tailwind-style tokenized CSS, Zustand-ready structure, Framer Motion-ready UI primitives
- **Backend**: Node.js + Fastify + TypeScript, Prisma + PostgreSQL, WebSocket sync channel, Zod validation-ready
- **Shared**: TypeScript contracts for entities, API DTOs, and AI tool schemas
- **Mobile/Desktop wrapper (planned)**: Capacitor / Tauri

## Monorepo Structure
```text
akitoolkit/
  frontend/   # Vite React app (design system + adaptive shell + module placeholders)
  backend/    # Fastify API + WS sync + Prisma schema + seed
  shared/     # Shared types/contracts
```

## Prerequisites
- Node.js 20+
- pnpm 9+
- PostgreSQL 15+

## Setup
1. Copy env file:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Install dependencies (from `akitoolkit/`):
   ```bash
   pnpm install
   ```
3. Generate Prisma client and run migrations:
   ```bash
   pnpm --filter @akitoolkit/backend prisma:generate
   pnpm --filter @akitoolkit/backend prisma:migrate
   ```
4. Seed sample data:
   ```bash
   pnpm --filter @akitoolkit/backend prisma:seed
   ```
5. Start dev servers:
   ```bash
   pnpm dev
   ```
   - Frontend: http://localhost:5173
   - Backend: http://localhost:4000
   - WS sync: ws://localhost:4000/ws

## Scripts
From `akitoolkit/`:
- `pnpm dev` – run frontend + backend in parallel
- `pnpm build` – build all packages
- `pnpm typecheck` – typecheck all packages
- `pnpm test` – run tests (scaffold placeholders)

## Key Design/Architecture Decisions
- **Liquid glass design tokens** in `frontend/src/styles/tokens.css` (radii, blur, opacity, shadows, themes).
- **Adaptive shell** in `frontend/src/components/shell/AppShell.tsx` with phone/tablet/desktop layouts.
- **Money stored as integer minor units** (`amountMinor` in cents/paise) to avoid floating-point errors.
- **Safe formula engine placeholder** (no `eval`) with parser/evaluator boundaries defined in shared/backend modules.
- **Offline-first sync model**: `SyncEvent` + `updatedAt` + version/conflict fields in schema; WS event contract in `shared/src/contracts.ts`.
- **AI tool calling via backend proxy**: tool schemas defined in shared contracts; confirmation required for destructive/financial actions.

## Module Coverage (Scaffolded)
- Tasks / reminders / habits
- Time suite (stopwatch, timers, alarms, pomodoro sessions)
- Notes / notebooks / links / versions
- Hybrid sheets (workbooks, sheets, typed columns, rows/cells, views)
- Finance (accounts, categories, transactions, budgets, goals, debts)
- Customization settings + dashboard layouts
- AI conversations/messages/action logs

## Troubleshooting
- **Prisma cannot connect**: verify `DATABASE_URL` in `backend/.env` and that PostgreSQL is running.
- **Port in use**: change `PORT` (backend) or Vite port in `frontend/vite.config.ts`.
- **pnpm workspace issues**: run `pnpm install` from `akitoolkit/` root (not package subfolders).
- **CORS errors**: ensure `FRONTEND_ORIGIN` matches the frontend dev URL.
- **WS not connecting**: confirm backend is running and use `ws://localhost:4000/ws`.

## Next Implementation Priorities
1. Auth (JWT access/refresh, Argon2) + per-user authorization guards.
2. Real CRUD endpoints + Zod validation + optimistic mutation hooks.
3. IndexedDB offline queue + conflict resolution replay.
4. Spreadsheet formula parser/evaluator with circular reference detection.
5. Timer engine using monotonic timestamps + background-safe scheduling.
6. AI tool executor with confirmation workflow and audit logs.
7. Capacitor/Tauri wrappers for notifications, biometrics, haptics.
