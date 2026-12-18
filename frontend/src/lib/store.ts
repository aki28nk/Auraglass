export type NavKey = "dashboard" | "tasks" | "time" | "notes" | "sheets" | "finance" | "settings" | "profile" | "ai";
export type ThemePreset = "frosted-light" | "translucent-dark" | "amoled-glass" | "coloros-pastel";
export type ThemeMode = "light" | "dark" | "auto";

export type Profile = { name: string; currency: "INR" | "USD"; focus: string; role: string; bio: string; };
export type Task = { id: string; title: string; due: string; tag: string; priority: "Low"|"Medium"|"High"; done: boolean; createdAt: string; };
export type Tx = { id: string; title: string; type: "income"|"expense"; account: string; category: string; amount: number; date: string; };
export type Note = { id: string; title: string; body: string; pinned: boolean; tag: "All"|"Specs"|"To-Do"; updatedAt: string; };
export type ChatMsg = { id: string; role: "user"|"assistant"; text: string; at: string; };
export type SheetRow = { id: string; category: string; planned: number; actual: number; };

export type AppState = {
  profile: Profile | null;
  theme: ThemePreset;
  themeMode: ThemeMode;
  tasks: Task[];
  txs: Tx[];
  notes: Note[];
  chats: ChatMsg[];
  sheetRows: SheetRow[];
  timer: { running: boolean; secondsLeft: number; label: string; };
  selectedDay: number;
};

const KEY = "akitoolkit_state_v1";
const LEGACY_KEY = "auraglass_state_v1";
const uid = () => Math.random().toString(36).slice(2,10);

export const APP_VERSION = "1.4.0";

export const defaultState = (): AppState => ({
  profile: null,
  theme: "frosted-light",
  themeMode: "auto",
  tasks: [],
  txs: [],
  notes: [],
  chats: [{ id: uid(), role: "assistant", text: "Hi! I'm Aki AI — your built-in planner assistant. I can add tasks, log expenses, create notes, summarize your progress, or set a focus timer.\n\nTry:\n• \"add task revise DSA tomorrow\"\n• \"spent 250 on food\"\n• \"income 5000 salary\"\n• \"set timer 25\"\n• \"summarize my progress\"", at: new Date().toISOString() }],
  sheetRows: [],
  timer: { running: false, secondsLeft: 25*60, label: "Focus session" },
  selectedDay: new Date().getDate(),
});

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...defaultState(),
      ...parsed,
      profile: parsed.profile ? { name: parsed.profile.name || "Friend", currency: (parsed.profile.currency==="USD"?"USD":"INR"), focus: parsed.profile.focus || "", role: (parsed.profile as any).role || "", bio: (parsed.profile as any).bio || "" } : null,
      timer: { ...defaultState().timer, ...(parsed.timer||{}), running: false },
      chats: parsed.chats && parsed.chats.length ? parsed.chats : defaultState().chats,
      tasks: (parsed.tasks || []).map((t:any) => ({ createdAt: todayISO(), ...t })),
      notes: (parsed.notes || []).map((n:any)=> ({ tag: "All", pinned:false, updatedAt: new Date().toISOString(), ...n })),
      themeMode: (parsed.themeMode as ThemeMode) || "auto",
      selectedDay: parsed.selectedDay || new Date().getDate(),
      sheetRows: parsed.sheetRows || [],
    };
  } catch { return defaultState(); }
}
export function saveState(s: AppState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}
export function fmtMoney(amount: number, currency: "INR"|"USD") {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}
export function todayISO() { return new Date().toISOString().slice(0,10); }
export function id() { return uid(); }
export function monthKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; }

let hapticsLoader: Promise<any> | null = null;
let lastHapticAt = 0;

export function haptic(ms=10) {
  const now = Date.now();
  if (now - lastHapticAt < 20) return;
  lastHapticAt = now;

  const cap = (window as any).Capacitor;
  const isNative = !!cap?.isNativePlatform?.();

  if (!isNative) {
    try { (navigator as any).vibrate?.(Math.max(8, ms)); } catch {}
    return;
  }

  if (!hapticsLoader) hapticsLoader = import("@capacitor/haptics").catch(() => null);
  hapticsLoader.then((mod) => {
    if (!mod) {
      try { (navigator as any).vibrate?.(Math.max(8, ms)); } catch {}
      return;
    }
    try {
      const { Haptics, ImpactStyle } = mod;
      if (ms <= 6) void Haptics.selectionChanged();
      else void Haptics.impact({ style: ms >= 14 ? ImpactStyle.Medium : ImpactStyle.Light });
    } catch {}
  }).catch(() => {});
}

export function resolveTheme(mode: ThemeMode, preset: ThemePreset): ThemePreset {
  if (mode !== "auto") {
    if (mode === "dark") return preset === "amoled-glass" ? "amoled-glass" : "translucent-dark";
    return preset === "translucent-dark" || preset === "amoled-glass" ? "frosted-light" : preset;
  }
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  if (prefersDark) return preset === "amoled-glass" ? "amoled-glass" : "translucent-dark";
  return preset === "translucent-dark" || preset === "amoled-glass" ? "frosted-light" : preset;
}
