import type { CSSProperties } from "react";
import type { Language } from "./i18n";
export type { Language };

export type NavKey = "dashboard" | "tasks" | "time" | "notes" | "sheets" | "finance" | "ledger" | "ai" | "profile" | "settings";
export type ThemePreset = "frosted-light" | "translucent-dark" | "amoled-glass" | "coloros-pastel";
export type ThemeMode = "light" | "dark" | "auto";
export type AccentKey = "lilac" | "rose" | "mint" | "amber" | "ocean";

export type AvatarGender = "neutral" | "feminine" | "masculine";
export type AvatarFace = "oval" | "round" | "square" | "heart";
export type AvatarHair = "short" | "bob" | "bun" | "long" | "curly" | "spiky" | "bald";
export type AvatarGlasses = "none" | "round" | "square" | "sun";
export type AvatarAccessory = "none" | "earrings" | "cap" | "headphones";
export type AvatarConfig = {
  gender: AvatarGender;
  face: AvatarFace;
  hair: AvatarHair;
  glasses: AvatarGlasses;
  accessory: AvatarAccessory;
  skin: string;
  hairColor: string;
};
export type Profile = { name: string; currency: "INR" | "USD"; focus: string; role: string; bio: string; avatar: AvatarConfig; };
export type Task = { id: string; title: string; due: string; tag: string; priority: "Low"|"Medium"|"High"; done: boolean; createdAt: string; };
export type Tx = { id: string; title: string; type: "income"|"expense"; account: string; category: string; amount: number; date: string; };
export type TodoItem = { id: string; text: string; done: boolean; };
export type Note = { id: string; title: string; body: string; pinned: boolean; tag: "All"|"Specs"|"To-Do"; updatedAt: string; todos: TodoItem[]; };
export type ChatMsg = { id: string; role: "user"|"assistant"; text: string; at: string; };
export type SheetRow = { id: string; category: string; planned: number; actual: number; };
export type Bill = { id: string; name: string; amount: number; dueDay: number; frequency: "monthly"|"weekly"|"yearly"; paid: boolean; createdAt: string; };
export type LedgerEntry = { id: string; person: string; type: "receivable"|"payable"; amount: number; note: string; status: "awaiting"|"payment_requested"|"settled"; createdAt: string; };
export type MemoryItem = { id: string; text: string; createdAt: string; };

export type AppState = {
  profile: Profile | null;
  theme: ThemePreset;
  themeMode: ThemeMode;
  accent: AccentKey;
  transparency: number;
  language: Language;
  introSeen: boolean;
  tasks: Task[];
  txs: Tx[];
  notes: Note[];
  chats: ChatMsg[];
  sheetRows: SheetRow[];
  bills: Bill[];
  ledger: LedgerEntry[];
  memories: MemoryItem[];
  timer: { running: boolean; secondsLeft: number; totalSeconds: number; label: string; };
  selectedDay: number;
  dismissedUpdate: string;
};

const KEY = "akitoolkit_state_v1";
const LEGACY_KEY = "auraglass_state_v1";
const uid = () => Math.random().toString(36).slice(2,10);

export const APP_VERSION = "1.6.2";

export const ACCENTS: Record<AccentKey, { accent: string; accent2: string; accent3: string }> = {
  lilac: { accent: "#83519c", accent2: "#cf7f74", accent3: "#b795cf" },
  rose: { accent: "#b84a6b", accent2: "#d98b6f", accent3: "#eea9bf" },
  mint: { accent: "#247f68", accent2: "#5eb596", accent3: "#9bd9c3" },
  amber: { accent: "#a56412", accent2: "#d69b43", accent3: "#edcb8f" },
  ocean: { accent: "#315fb5", accent2: "#5e97da", accent3: "#9fc2ef" },
};

export const AVATAR_GENDERS: AvatarGender[] = ["neutral", "feminine", "masculine"];
export const AVATAR_FACES: AvatarFace[] = ["oval", "round", "square", "heart"];
export const AVATAR_HAIRS: AvatarHair[] = ["short", "bob", "bun", "long", "curly", "spiky", "bald"];
export const AVATAR_GLASSES: AvatarGlasses[] = ["none", "round", "square", "sun"];
export const AVATAR_ACCESSORIES: AvatarAccessory[] = ["none", "earrings", "cap", "headphones"];
export const AVATAR_SKINS = ["#f6d7bd", "#efc29f", "#d99b72", "#b5764e", "#8a5637", "#5f3d2a"];
export const AVATAR_HAIR_COLORS = ["#2a2024", "#5b3625", "#a35f2e", "#d6a14a", "#e8d6c0", "#c44f6a", "#5d58a6", "#3f8c82"];

export const DEFAULT_AVATAR: AvatarConfig = {
  gender: "neutral",
  face: "oval",
  hair: "short",
  glasses: "none",
  accessory: "none",
  skin: AVATAR_SKINS[0],
  hairColor: AVATAR_HAIR_COLORS[0],
};

export function normalizeAvatar(input: unknown): AvatarConfig {
  const raw = (input && typeof input === "object" ? input : {}) as Partial<AvatarConfig>;
  return {
    gender: AVATAR_GENDERS.includes(raw.gender as AvatarGender) ? raw.gender as AvatarGender : DEFAULT_AVATAR.gender,
    face: AVATAR_FACES.includes(raw.face as AvatarFace) ? raw.face as AvatarFace : DEFAULT_AVATAR.face,
    hair: AVATAR_HAIRS.includes(raw.hair as AvatarHair) ? raw.hair as AvatarHair : DEFAULT_AVATAR.hair,
    glasses: AVATAR_GLASSES.includes(raw.glasses as AvatarGlasses) ? raw.glasses as AvatarGlasses : DEFAULT_AVATAR.glasses,
    accessory: AVATAR_ACCESSORIES.includes(raw.accessory as AvatarAccessory) ? raw.accessory as AvatarAccessory : DEFAULT_AVATAR.accessory,
    skin: typeof raw.skin === "string" && raw.skin ? raw.skin : DEFAULT_AVATAR.skin,
    hairColor: typeof raw.hairColor === "string" && raw.hairColor ? raw.hairColor : DEFAULT_AVATAR.hairColor,
  };
}

export function accentVars(key: AccentKey, transparency = 16): CSSProperties {
  const a = ACCENTS[key] || ACCENTS.lilac;
  const clear = Math.max(0, Math.min(100, Number.isFinite(transparency) ? transparency : 16));
  return {
    "--accent": a.accent,
    "--accent-2": a.accent2,
    "--accent-3": a.accent3,
    "--glass-keep": `${(100 - clear * 0.45).toFixed(1)}%`,
    "--glass-keep-strong": `${(100 - clear * 0.38).toFixed(1)}%`,
  } as CSSProperties;
}

export const defaultState = (): AppState => ({
  profile: null,
  theme: "frosted-light",
  themeMode: "auto",
  accent: "lilac",
  transparency: 16,
  language: "en",
  introSeen: false,
  tasks: [],
  txs: [],
  notes: [],
  chats: [],
  sheetRows: [],
  bills: [],
  ledger: [],
  memories: [],
  timer: { running: false, secondsLeft: 25*60, totalSeconds: 25*60, label: "time.session" },
  selectedDay: new Date().getDate(),
  dismissedUpdate: "",
});

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = defaultState();
    const rawTimer = (parsed.timer || {}) as Partial<AppState["timer"]>;
    const timerLeft = Number.isFinite(rawTimer.secondsLeft) ? Math.max(0, Number(rawTimer.secondsLeft)) : base.timer.secondsLeft;
    const timerTotal = Number.isFinite(rawTimer.totalSeconds) && Number(rawTimer.totalSeconds) > 0
      ? Number(rawTimer.totalSeconds)
      : Math.max(timerLeft, base.timer.totalSeconds);
    const timerLabel = typeof rawTimer.label === "string" && rawTimer.label && rawTimer.label !== "Focus session"
      ? rawTimer.label
      : "time.session";
    const rawTransparency = Number((parsed as Partial<AppState>).transparency);
    const transparency = Number.isFinite(rawTransparency) ? Math.max(0, Math.min(100, rawTransparency)) : base.transparency;
    return {
      ...base,
      ...parsed,
      profile: parsed.profile ? {
        name: parsed.profile.name || "Friend",
        currency: (parsed.profile.currency === "USD" ? "USD" : "INR"),
        focus: parsed.profile.focus || "",
        role: (parsed.profile as any).role || "",
        bio: (parsed.profile as any).bio || "",
        avatar: normalizeAvatar((parsed.profile as any).avatar),
      } : null,
      accent: (parsed.accent as AccentKey) || "lilac",
      transparency,
      language: (parsed.language as Language) || "en",
      introSeen: parsed.profile ? (parsed.introSeen ?? true) : false,
      timer: { running: false, secondsLeft: Math.min(timerLeft, timerTotal), totalSeconds: timerTotal, label: timerLabel },
      chats: (parsed.chats || []).filter((m: any) => !(m?.role === "assistant" && typeof m.text === "string" && m.text.startsWith("Hi! I'm Aki AI"))),
      tasks: (parsed.tasks || []).map((t:any) => ({ createdAt: todayISO(), ...t })),
      notes: (parsed.notes || []).map((n:any)=> ({ tag: "All", pinned:false, updatedAt: new Date().toISOString(), ...n, todos: Array.isArray(n.todos) ? n.todos : [] })),
      bills: (parsed.bills || []).map((b:any)=> ({ createdAt: new Date().toISOString(), paid:false, frequency:"monthly", dueDay:1, ...b })),
      ledger: (parsed.ledger || []).map((l:any)=> ({ note:"", status:"awaiting", createdAt: new Date().toISOString(), ...l })),
      memories: (parsed.memories || []).map((m:any)=> ({ createdAt: new Date().toISOString(), ...m })),
      sheetRows: parsed.sheetRows || [],
      themeMode: (parsed.themeMode as ThemeMode) || "auto",
      selectedDay: parsed.selectedDay || new Date().getDate(),
      dismissedUpdate: parsed.dismissedUpdate || "",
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
export function round2(n: number) { return Math.round(n * 100) / 100; }
export function monthKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; }

export function compareVersions(a: string, b: string) {
  const pa = a.split(".").map(n => Number(n.replace(/\D/g, "")) || 0);
  const pb = b.split(".").map(n => Number(n.replace(/\D/g, "")) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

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

export function resolveTheme(mode: ThemeMode, preset: ThemePreset, prefersDark = !!window.matchMedia?.("(prefers-color-scheme: dark)").matches): ThemePreset {
  if (mode !== "auto") {
    if (mode === "dark") return preset === "amoled-glass" ? "amoled-glass" : "translucent-dark";
    return preset === "translucent-dark" || preset === "amoled-glass" ? "frosted-light" : preset;
  }
  if (prefersDark) return preset === "amoled-glass" ? "amoled-glass" : "translucent-dark";
  return preset === "translucent-dark" || preset === "amoled-glass" ? "frosted-light" : preset;
}
