# AI Tool Calling (Aura AI) – Scaffold

Aura AI runs through a backend proxy (`/api/ai/chat`) so API keys are never exposed to the client.

## Flow
1. Client sends user message + UI context (current page, selected entity IDs, local time).
2. Backend builds prompt (system + user + context) and exposes tool definitions.
3. Model returns text and/or tool proposals.
4. Backend validates tool input (Zod) against schema.
5. If `requiresConfirmation=true` (destructive/financial), return a pending action proposal.
6. User confirms in UI -> `POST /api/ai/actions/:id/confirm` executes tool.
7. Execution result is logged in `AiActionLog` and returned to chat.

## Safety Rules
- Confirm before: deleting data, bulk edits, financial ledger writes, recurring rule changes with side effects.
- Enforce per-user authorization inside every tool executor.
- Validate all model-produced arguments (no raw SQL, no unsafe formulas).
- Rate-limit chat/tool endpoints.
- Store audit log (input/output/status/error).

## Tool Names (initial)
- Tasks: `task.create`, `task.update`, `task.reschedule`, `task.summarize`
- Time: `time.start_timer`, `time.pause_timer`, `time.reset_timer`, `time.configure_pomodoro`
- Notes: `note.create`, `note.summarize`, `note.extract_action_items`
- Sheets: `sheet.create_table`, `sheet.add_rows`, `sheet.write_formula`
- Finance: `finance.log_transaction` (confirm), `finance.categorize_transaction` (confirm), `finance.summarize_spending`

See `shared/src/ai-tools.ts` for the contract-level schema list.
