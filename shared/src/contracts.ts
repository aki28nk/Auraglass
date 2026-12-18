// Shared domain contracts for AkiToolkit (frontend/backend).
// Money is always represented as integer minor units (cents/paise).

export type ID = string;
export type ISODateString = string;

export type ThemePreset = "frosted-light" | "translucent-dark" | "amoled-glass" | "coloros-pastel";
export type DensityMode = "compact" | "balanced" | "spacious";
export type CurvatureMode = "soft" | "extra-curvy" | "max-pill";

export interface UserSettings {
  userId: ID;
  themePreset: ThemePreset;
  accentColor: string;
  blurIntensity: number; // 0-100
  cardOpacity: number; // 0-100
  borderGlow: number; // 0-100
  curvature: CurvatureMode;
  density: DensityMode;
  defaultPage: string;
  clockFormat: "12h" | "24h";
  weekStart: "sun" | "mon";
  currencyCode: string;
  locale: string;
  decimalPrecision: number;
  hapticsEnabled: boolean;
  aiPersonality: "minimal" | "coach" | "analyst" | "friendly";
  aiModulePermissions: {
    tasks: boolean;
    notes: boolean;
    sheets: boolean;
    finance: boolean;
    time: boolean;
  };
  updatedAt: ISODateString;
}

export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "todo" | "in_progress" | "done" | "archived";

export interface Task {
  id: ID;
  userId: ID;
  listId: ID | null;
  parentTaskId: ID | null;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueAt?: ISODateString;
  remindAt?: ISODateString;
  recurrenceRule?: string; // RRULE-like string or custom cron/interval
  tags: string[];
  estimatedMinutes?: number;
  actualMinutes?: number;
  completedAt?: ISODateString;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  version: number;
}

export interface Habit {
  id: ID;
  userId: ID;
  name: string;
  scheduleRule: string;
  streakCount: number;
  lastCompletedOn?: string; // YYYY-MM-DD
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface Note {
  id: ID;
  userId: ID;
  notebookId: ID | null;
  title: string;
  contentJson: unknown; // block-editor document
  plainText: string;
  tags: string[];
  isPinned: boolean;
  isArchived: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  version: number;
}

export type ColumnType =
  | "text"
  | "number"
  | "currency"
  | "date"
  | "checkbox"
  | "select"
  | "multi_select"
  | "status"
  | "formula"
  | "relation"
  | "progress";

export interface SheetColumn {
  id: ID;
  sheetId: ID;
  name: string;
  type: ColumnType;
  width: number;
  config: Record<string, unknown>; // select options, relation target, formula expr, etc.
  order: number;
}

export interface SheetCell {
  id: ID;
  rowId: ID;
  columnId: ID;
  value: unknown;
  displayValue?: string;
  updatedAt: ISODateString;
}

export interface SheetView {
  id: ID;
  sheetId: ID;
  name: string;
  kind: "table" | "kanban" | "gallery" | "calendar";
  config: Record<string, unknown>; // filters/sorts/grouping/calendar date field
}

export type TransactionType = "income" | "expense" | "transfer";

export interface Account {
  id: ID;
  userId: ID;
  name: string;
  type: "cash" | "bank" | "credit_card" | "savings" | "wallet" | "custom";
  currencyCode: string;
  openingBalanceMinor: number;
  currentBalanceMinor: number;
  archived: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  version: number;
}

export interface Transaction {
  id: ID;
  userId: ID;
  type: TransactionType;
  accountId: ID;
  toAccountId?: ID; // transfers
  categoryId?: ID;
  amountMinor: number; // integer minor units
  currencyCode: string;
  occurredAt: ISODateString;
  merchant?: string;
  note?: string;
  tags: string[];
  receiptUrl?: string;
  recurringRule?: string;
  linkedDebtId?: ID;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  version: number;
}

export interface Budget {
  id: ID;
  userId: ID;
  categoryId: ID;
  month: string; // YYYY-MM
  limitMinor: number;
  spentMinor: number;
  currencyCode: string;
}

export interface TimerPreset {
  id: ID;
  userId: ID;
  name: string;
  durationMs: number;
  kind: "timer" | "pomodoro_focus" | "pomodoro_break" | "pomodoro_long_break";
}

export interface PomodoroSession {
  id: ID;
  userId: ID;
  taskId?: ID;
  phase: "focus" | "short_break" | "long_break";
  startedAt: ISODateString;
  endedAt?: ISODateString;
  plannedDurationMs: number;
  actualDurationMs?: number;
  completed: boolean;
}

export interface SyncEvent {
  id: ID;
  userId: ID;
  entityType: string;
  entityId: ID;
  operation: "create" | "update" | "delete";
  payload: unknown;
  clientMutationId: string;
  version: number;
  updatedAt: ISODateString;
}

// API envelopes
export interface ApiOk<T> { ok: true; data: T; }
export interface ApiErr { ok: false; error: { code: string; message: string; details?: unknown }; }
export type ApiResponse<T> = ApiOk<T> | ApiErr;

export interface Paginated<T> {
  items: T[];
  nextCursor?: string;
}
