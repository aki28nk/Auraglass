import type { CSSProperties } from "react";
import type { Language } from "./i18n";
export type { Language };

export type NavKey = "dashboard" | "tasks" | "time" | "notes" | "sheets" | "finance" | "ledger" | "ai" | "avatar" | "profile" | "settings";
export type ThemePreset = "frosted-light" | "translucent-dark" | "amoled-glass" | "coloros-pastel";
export type ThemeMode = "light" | "dark" | "amoled" | "auto";
export type AccentKey = "lilac" | "rose" | "mint" | "amber" | "ocean" | "mylapore" | "maravali" | "temple" | "chettinad" | "tamilsilk" | "kumbakonam" | "palani" | "thanjavur" | "silambu" | "trichy" | "chennai" | "coffee";
export type MenuMotion = "flow-vertical" | "flow-horizontal" | "calm";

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
export type HumationSelections = { head: string; body: string; bottom: string; item: string; glasses: string };
export type HumationColors = { stroke: string; hair: string; skin: string; clothes: string; bottom: string };
export type HumationConfig = {
  active: boolean;
  seed: string;
  selections: HumationSelections;
  colors: HumationColors;
  background: string;
};
export type Profile = { name: string; currency: "INR" | "USD"; focus: string; role: string; bio: string; avatar: AvatarConfig; humation?: HumationConfig; };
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
  glassBlur: number;
  glassResonance: number;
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
  menuMotion: MenuMotion;
};

const KEY = "akitoolkit_state_v1";
const LEGACY_KEY = "auraglass_state_v1";
const uid = () => Math.random().toString(36).slice(2,10);

export const APP_VERSION = "1.6.19";

export const ACCENTS: Record<AccentKey, { accent: string; accent2: string; accent3: string }> = {
  lilac: { accent: "#83519c", accent2: "#cf7f74", accent3: "#b795cf" },
  rose: { accent: "#b84a6b", accent2: "#d98b6f", accent3: "#eea9bf" },
  mint: { accent: "#247f68", accent2: "#5eb596", accent3: "#9bd9c3" },
  amber: { accent: "#a56412", accent2: "#d69b43", accent3: "#edcb8f" },
  ocean: { accent: "#315fb5", accent2: "#5e97da", accent3: "#9fc2ef" },
  // Tamil-culture inspired accents.
  mylapore: { accent: "#e8590c", accent2: "#f76707", accent3: "#ffa94d" },
  maravali: { accent: "#2b8a3e", accent2: "#3cb371", accent3: "#69db7c" },
  temple: { accent: "#b8860b", accent2: "#d4a017", accent3: "#f2c14e" },
  chettinad: { accent: "#a61e1e", accent2: "#c92a2a", accent3: "#ff8787" },
  tamilsilk: { accent: "#8b6f47", accent2: "#b08968", accent3: "#f0dcc4" },
  // More Tamil-culture inspired accents.
  kumbakonam: { accent: "#c98a04", accent2: "#e3b341", accent3: "#f5d67b" },
  palani: { accent: "#2e7d32", accent2: "#43a047", accent3: "#81c784" },
  thanjavur: { accent: "#b8860b", accent2: "#d4a017", accent3: "#f2c14e" },
  silambu: { accent: "#b23a48", accent2: "#d05563", accent3: "#ef9aa5" },
  trichy: { accent: "#2f6db3", accent2: "#4a90d9", accent3: "#90c4f5" },
  // Chennai (Marina / sea + sunrise) theme.
  chennai: { accent: "#0ea5a4", accent2: "#f59e42", accent3: "#7dd3fc" },
  // Filter Coffee (unlocked easter egg).
  coffee: { accent: "#7a4a2b", accent2: "#b07a4a", accent3: "#e0c0a0" },
};

/** Brighter accent ramp used by the pure-black AMOLED theme (violet / pink / blue). */
export const AMOLED_ACCENTS: Record<AccentKey, { accent: string; accent2: string; accent3: string }> = {
  lilac: { accent: "#b497ff", accent2: "#ff9ad5", accent3: "#6cc8ff" },
  rose: { accent: "#ff8fc0", accent2: "#ffb39a", accent3: "#a99bff" },
  mint: { accent: "#6ee7c1", accent2: "#7cc9ff", accent3: "#c39bff" },
  amber: { accent: "#ffc56b", accent2: "#ff9ad5", accent3: "#8fb8ff" },
  ocean: { accent: "#7fb5ff", accent2: "#c59bff", accent3: "#ff9ad5" },
  // Brighter variants for the pure-black AMOLED theme.
  mylapore: { accent: "#ff922b", accent2: "#ff7b39", accent3: "#ffc078" },
  maravali: { accent: "#69db7c", accent2: "#51cf66", accent3: "#8ce99a" },
  temple: { accent: "#ffd43b", accent2: "#f2c14e", accent3: "#ffe066" },
  chettinad: { accent: "#ff8787", accent2: "#ff6b6b", accent3: "#ffa8a8" },
  tamilsilk: { accent: "#e9c8a9", accent2: "#f0dcc4", accent3: "#fff3e0" },
  kumbakonam: { accent: "#ffd43b", accent2: "#f5d67b", accent3: "#fff3bf" },
  palani: { accent: "#66bb6a", accent2: "#81c784", accent3: "#c8e6c9" },
  thanjavur: { accent: "#ffe066", accent2: "#f2c14e", accent3: "#fff3bf" },
  silambu: { accent: "#ff8fa3", accent2: "#ef9aa5", accent3: "#ffc2cc" },
  trichy: { accent: "#64b5f6", accent2: "#90caf9", accent3: "#bbdefb" },
  chennai: { accent: "#5eead4", accent2: "#fbbf77", accent3: "#93c5fd" },
  coffee: { accent: "#c98a5a", accent2: "#e0b080", accent3: "#f0d8c0" },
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

export const DEFAULT_HUMATION: HumationConfig = {
  active: true,
  seed: "aki",
  selections: { head: "fluffy-bob", body: "cropped-shirt", bottom: "wide-pants", item: "none", glasses: "none" },
  colors: { stroke: "#221b2e", hair: "#3a2a56", skin: "#f2c9a8", clothes: "#8b6fd6", bottom: "#2f2942" },
  background: "transparent",
};

export function normalizeHumation(input: unknown): HumationConfig {
  const raw = (input && typeof input === "object" ? input : {}) as Partial<HumationConfig>;
  const sel = (raw.selections && typeof raw.selections === "object" ? raw.selections : {}) as Partial<HumationSelections>;
  const col = (raw.colors && typeof raw.colors === "object" ? raw.colors : {}) as Partial<HumationColors>;
  const str = (value: unknown, fallback: string) => (typeof value === "string" && value.trim() ? value.trim() : fallback);
  return {
    active: !!raw.active,
    seed: str(raw.seed, DEFAULT_HUMATION.seed).slice(0, 48),
    selections: {
      head: str(sel.head, DEFAULT_HUMATION.selections.head),
      body: str(sel.body, DEFAULT_HUMATION.selections.body),
      bottom: str(sel.bottom, DEFAULT_HUMATION.selections.bottom),
      item: str(sel.item, DEFAULT_HUMATION.selections.item),
      glasses: str(sel.glasses, DEFAULT_HUMATION.selections.glasses),
    },
    colors: {
      stroke: str(col.stroke, DEFAULT_HUMATION.colors.stroke),
      hair: str(col.hair, DEFAULT_HUMATION.colors.hair),
      skin: str(col.skin, DEFAULT_HUMATION.colors.skin),
      clothes: str(col.clothes, DEFAULT_HUMATION.colors.clothes),
      bottom: str(col.bottom, DEFAULT_HUMATION.colors.bottom),
    },
    background: str(raw.background, DEFAULT_HUMATION.background),
  };
}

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

export function accentVars(key: AccentKey, transparency = 16, blur = 50, theme?: ThemePreset): CSSProperties {
  const pal = theme === "amoled-glass" ? AMOLED_ACCENTS : ACCENTS;
  let a = pal[key] || pal.lilac;
  // Chennai (Singara Chennai): specific night/dark palette; AMOLED uses the dark palette.
  if (key === "chennai") {
    if (theme === "amoled-glass") {
      a = { accent: "#4dd6c8", accent2: "#f2a65a", accent3: "#7ec8ff" }; // dark-only for AMOLED
    } else if (theme === "translucent-dark") {
      a = { accent: "#35c9b8", accent2: "#f0a45a", accent3: "#7cc4ff" }; // night/dark
    } else {
      a = { accent: "#0ea5a4", accent2: "#f59e42", accent3: "#4fb3ff" }; // day/light
    }
  }
  const clear = Math.max(0, Math.min(100, Number.isFinite(transparency) ? transparency : 16));
  const soft = Math.max(0, Math.min(100, Number.isFinite(blur) ? blur : 50));
  const blurPx = Math.round(soft * 0.32 * 10) / 10;
  return {
    "--accent": a.accent,
    "--accent-2": a.accent2,
    "--accent-3": a.accent3,
    // 0 = solid glass, 100 = very clear see-through panes.
    "--glass-keep": `${(100 - clear * 0.78).toFixed(1)}%`,
    "--glass-keep-strong": `${(100 - clear * 0.66).toFixed(1)}%`,
    // 0 = crisp (no blur), 100 = heavy frosted blur (32px).
    "--blur-glass": `${blurPx}px`,
    "--glass-sat": `${(118 + soft * 0.34).toFixed(0)}%`,
  } as CSSProperties;
}

export const defaultState = (): AppState => ({
  profile: null,
  theme: "frosted-light",
  themeMode: "auto",
  accent: "lilac",
  transparency: 22,
  glassBlur: 50,
  glassResonance: 150,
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
  menuMotion: "flow-vertical",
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
    const rawBlur = Number((parsed as Partial<AppState>).glassBlur);
    const glassBlur = Number.isFinite(rawBlur) ? Math.max(0, Math.min(100, rawBlur)) : base.glassBlur;
    const rawRes = Number((parsed as Partial<AppState>).glassResonance);
    const glassResonance = Number.isFinite(rawRes) ? Math.max(80, Math.min(220, rawRes)) : base.glassResonance;
    const rawThemeMode = parsed.themeMode as ThemeMode;
    const themeMode: ThemeMode = ["light", "dark", "amoled", "auto"].includes(rawThemeMode) ? rawThemeMode : "auto";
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
        humation: normalizeHumation((parsed.profile as any).humation),
      } : null,
      accent: (parsed.accent as AccentKey) || "lilac",
      transparency,
      glassBlur,
      glassResonance,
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
      themeMode,
      selectedDay: parsed.selectedDay || new Date().getDate(),
      dismissedUpdate: parsed.dismissedUpdate || "",
      menuMotion: (["flow-vertical","flow-horizontal","calm"].includes((parsed as any).menuMotion) ? (parsed as any).menuMotion : "flow-vertical") as MenuMotion,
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
  if (mode === "amoled") return "amoled-glass";
  if (mode === "dark") return preset === "amoled-glass" ? "amoled-glass" : "translucent-dark";
  if (mode === "light") return preset === "translucent-dark" || preset === "amoled-glass" ? "frosted-light" : preset;
  if (prefersDark) return preset === "amoled-glass" ? "amoled-glass" : "translucent-dark";
  return preset === "translucent-dark" || preset === "amoled-glass" ? "frosted-light" : preset;
}
