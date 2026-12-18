# AkiToolkit API (Scaffold)

Base URL: `http://localhost:4000/api`
Response envelope:
- Success: `{ "ok": true, "data": ... }`
- Error: `{ "ok": false, "error": { "code": "...", "message": "...", "details": ... } }`

## Auth
- `POST /auth/register` – create account (email/password)
- `POST /auth/login` – returns access + refresh tokens
- `POST /auth/refresh` – rotate refresh token, issue new access token
- `POST /auth/logout` – revoke refresh token
- `GET /auth/me` – current user profile

## Tasks / Habits
- `GET /tasks` (filters: `status`, `listId`, `due`, `tag`, `q`)
- `POST /tasks`
- `GET /tasks/:id`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id` (soft delete/archive recommended)
- `POST /tasks/:id/complete`
- `GET /tasks/views/today`
- `GET /tasks/views/upcoming`
- `GET /tasks/habits` / `POST /tasks/habits` / `POST /tasks/habits/:id/log`

## Notes
- `GET /notes` (filters: `notebookId`, `tag`, `pinned`, `archived`)
- `POST /notes`
- `GET /notes/:id`
- `PATCH /notes/:id`
- `DELETE /notes/:id`
- `GET /notes/search?q=...`
- `GET /notes/:id/versions`
- `POST /notes/:id/restore-version`

## Sheets (Hybrid Spreadsheet/Database)
- `GET /sheets/workbooks`
- `POST /sheets/workbooks`
- `GET /sheets/:sheetId`
- `POST /sheets/:sheetId/columns`
- `PATCH /sheets/:sheetId/columns/:columnId`
- `POST /sheets/:sheetId/rows`
- `PATCH /sheets/:sheetId/cells` (batch cell updates)
- `POST /sheets/:sheetId/formula/validate`
- `GET /sheets/:sheetId/views` / `POST /sheets/:sheetId/views`
- `GET /sheets/:sheetId/export.csv`

## Finance
- `GET /finance/accounts` / `POST /finance/accounts` / `PATCH /finance/accounts/:id`
- `GET /finance/transactions` / `POST /finance/transactions` / `PATCH /finance/transactions/:id`
- `GET /finance/categories` / `POST /finance/categories`
- `GET /finance/budgets` / `POST /finance/budgets`
- `GET /finance/goals` / `POST /finance/goals`
- `GET /finance/debts` / `POST /finance/debts` / `POST /finance/debts/:id/settle`
- `GET /finance/analytics/summary?month=YYYY-MM`
- `GET /finance/analytics/cashflow?from=&to=`
- `GET /finance/export.csv`

## Time Suite
- `GET /time/presets` / `POST /time/presets`
- `GET /time/alarms` / `POST /time/alarms` / `PATCH /time/alarms/:id`
- `GET /time/pomodoro/sessions` / `POST /time/pomodoro/sessions` / `PATCH /time/pomodoro/sessions/:id`

## Customization
- `GET /customization/settings`
- `PATCH /customization/settings`
- `GET /customization/dashboard-layouts`
- `POST /customization/dashboard-layouts`
- `PATCH /customization/dashboard-layouts/:id`

## AI
- `GET /ai/tools` (tool definitions for client/UI)
- `POST /ai/chat` (message + context; returns assistant message and/or action proposals)
- `POST /ai/actions/:id/confirm` (executes a pending destructive/financial action)
- `POST /ai/actions/:id/cancel`
- `GET /ai/conversations` / `GET /ai/conversations/:id`

## Sync
- `GET /sync/pull?cursor=...` (incremental changes)
- `POST /sync/push` (batch offline mutations; idempotent by `clientMutationId`)

### Sync push payload (example)
```json
{
  "mutations": [
    {
      "clientMutationId": "cm_123",
      "entityType": "task",
      "entityId": "task_1",
      "operation": "update",
      "baseVersion": 3,
      "updatedAt": "2026-12-18T10:00:00.000Z",
      "payload": { "status": "done" }
    }
  ]
}
```
