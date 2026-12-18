export type NavKey = "dashboard" | "tasks" | "time" | "notes" | "sheets" | "finance" | "settings";
export type ThemePreset = "frosted-light" | "translucent-dark" | "amoled-glass" | "coloros-pastel";

export type Profile = { name: string; currency: "INR" | "USD"; focus: string; };
export type Task = { id: string; title: string; due: string; tag: string; priority: "Low"|"Medium"|"High"; done: boolean; };
export type Tx = { id: string; title: string; type: "income"|"expense"; account: string; category: string; amount: number; date: string; };
export type Note = { id: string; title: string; body: string; pinned: boolean; updatedAt: string; };
export type BudgetRow = { id: string; category: string; planned: number; actual: number; };

export type AppState = {
  profile: Profile | null;
  theme: ThemePreset;
  tasks: Task[];
  txs: Tx[];
  notes: Note[];
  budgetRows: BudgetRow[];
  timer: { running: boolean; secondsLeft: number; label: string; };
};

const KEY = "akitoolkit_state_v1";
const LEGACY_KEY = "auraglass_state_v1";
const uid = () => Math.random().toString(36).slice(2,10);

export const defaultState = (): AppState => ({
  profile: null,
  theme: "frosted-light",
  tasks: [],
  txs: [],
  notes: [],
  budgetRows: [],
  timer: { running: false, secondsLeft: 25*60, label: "Focus session" },
});

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as AppState;
    return { ...defaultState(), ...parsed, timer: { ...defaultState().timer, ...parsed.timer, running: false } };
  } catch { return defaultState(); }
}
export function saveState(s: AppState) { localStorage.setItem(KEY, JSON.stringify(s)); }
export function fmtMoney(amount: number, currency: "INR"|"USD") {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}
export function todayISO() { return new Date().toISOString().slice(0,10); }
export function id() { return uid(); }
