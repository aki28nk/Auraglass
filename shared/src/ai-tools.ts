// AI tool-calling schemas (contract-level). Backend should validate with Zod before execution.
// Destructive/financial actions require confirmation.

export type AiToolName =
  | "task.create"
  | "task.update"
  | "task.reschedule"
  | "task.summarize"
  | "time.start_timer"
  | "time.pause_timer"
  | "time.reset_timer"
  | "time.configure_pomodoro"
  | "note.create"
  | "note.summarize"
  | "note.extract_action_items"
  | "sheet.create_table"
  | "sheet.add_rows"
  | "sheet.write_formula"
  | "finance.log_transaction"
  | "finance.categorize_transaction"
  | "finance.summarize_spending";

export interface AiToolDefinition {
  name: AiToolName;
  description: string;
  requiresConfirmation: boolean;
  inputSchema: Record<string, unknown>; // JSON-schema-like contract (Zod source of truth in backend)
}

export const AI_TOOL_DEFINITIONS: AiToolDefinition[] = [
  { name: "task.create", description: "Create a task/reminder", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["title"], properties: { title: { type: "string" }, dueAt: { type: "string" }, priority: { type: "string" }, tags: { type: "array", items: { type: "string" } }, recurrenceRule: { type: "string" } } } },
  { name: "task.update", description: "Update task fields", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["taskId", "patch"], properties: { taskId: { type: "string" }, patch: { type: "object" } } } },
  { name: "task.reschedule", description: "Reschedule a task/reminder", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["taskId", "dueAt"], properties: { taskId: { type: "string" }, dueAt: { type: "string" }, remindAt: { type: "string" } } } },
  { name: "task.summarize", description: "Summarize tasks by filter", requiresConfirmation: false,
    inputSchema: { type: "object", properties: { scope: { type: "string", enum: ["today", "upcoming", "overdue", "all"] } } } },
  { name: "time.start_timer", description: "Start a timer or pomodoro", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["mode"], properties: { mode: { type: "string", enum: ["timer", "pomodoro"] }, durationMs: { type: "number" }, taskId: { type: "string" } } } },
  { name: "time.pause_timer", description: "Pause active timer/pomodoro", requiresConfirmation: false,
    inputSchema: { type: "object", properties: { sessionId: { type: "string" } } } },
  { name: "time.reset_timer", description: "Reset active timer/pomodoro", requiresConfirmation: false,
    inputSchema: { type: "object", properties: { sessionId: { type: "string" } } } },
  { name: "time.configure_pomodoro", description: "Update pomodoro settings", requiresConfirmation: false,
    inputSchema: { type: "object", properties: { focusMs: { type: "number" }, shortBreakMs: { type: "number" }, longBreakMs: { type: "number" }, roundsToLongBreak: { type: "number" } } } },
  { name: "note.create", description: "Create or draft a note", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["title"], properties: { title: { type: "string" }, content: { type: "string" }, notebookId: { type: "string" }, tags: { type: "array", items: { type: "string" } } } } },
  { name: "note.summarize", description: "Summarize a note", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["noteId"], properties: { noteId: { type: "string" }, style: { type: "string" } } } },
  { name: "note.extract_action_items", description: "Extract actionable tasks from a note", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["noteId"], properties: { noteId: { type: "string" }, createTasks: { type: "boolean" } } } },
  { name: "sheet.create_table", description: "Create a workbook/sheet table from instructions", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["name", "columns"], properties: { name: { type: "string" }, columns: { type: "array" }, rows: { type: "array" } } } },
  { name: "sheet.add_rows", description: "Add rows to a sheet", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["sheetId", "rows"], properties: { sheetId: { type: "string" }, rows: { type: "array" } } } },
  { name: "sheet.write_formula", description: "Write a formula into a cell/column", requiresConfirmation: false,
    inputSchema: { type: "object", required: ["sheetId", "target", "formula"], properties: { sheetId: { type: "string" }, target: { type: "object" }, formula: { type: "string" } } } },
  { name: "finance.log_transaction", description: "Log income/expense/transfer", requiresConfirmation: true,
    inputSchema: { type: "object", required: ["type", "amountMinor", "currencyCode"], properties: { type: { type: "string", enum: ["income", "expense", "transfer"] }, amountMinor: { type: "integer" }, currencyCode: { type: "string" }, accountId: { type: "string" }, toAccountId: { type: "string" }, categoryId: { type: "string" }, occurredAt: { type: "string" }, merchant: { type: "string" }, note: { type: "string" } } } },
  { name: "finance.categorize_transaction", description: "Categorize a transaction", requiresConfirmation: true,
    inputSchema: { type: "object", required: ["transactionId", "categoryId"], properties: { transactionId: { type: "string" }, categoryId: { type: "string" } } } },
  { name: "finance.summarize_spending", description: "Summarize spending for a period", requiresConfirmation: false,
    inputSchema: { type: "object", properties: { period: { type: "string", enum: ["this_month", "last_month", "custom"] }, from: { type: "string" }, to: { type: "string" }, categoryId: { type: "string" } } } }
];

export interface AiActionProposal {
  id: string;
  tool: AiToolName;
  summary: string;
  input: Record<string, unknown>;
  requiresConfirmation: boolean;
  risk: "low" | "medium" | "high";
}
