// Hidden easter eggs registry. Stored locally, never synced.
const KEY = "akitoolkit.eggs.v1";

export const EGGS = [
  { id: "version", name: "Version Whisper" },
  { id: "title", name: "Marina Hello" },
  { id: "chennai", name: "Singara Sparkle" },
  { id: "palani", name: "Mayil Words" },
  { id: "thanjavur", name: "Tanjore Brush" },
  { id: "stars", name: "Moon Stars" },
  { id: "coffee", name: "Filter Coffee" },
  { id: "logo", name: "Spinning Logo" },
  { id: "murugan", name: "Murugan Whisper" },
] as const;

export type EggId = (typeof EGGS)[number]["id"];

export function getDiscoveredEggs(): EggId[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((id): id is EggId => EGGS.some((e) => e.id === id)) : [];
  } catch {
    return [];
  }
}

export function discoverEgg(id: EggId): EggId[] {
  try {
    const current = getDiscoveredEggs();
    if (current.includes(id)) return current;
    const next = [...current, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("akitoolkit:egg", { detail: id }));
    return next;
  } catch {
    return [];
  }
}

export function eggName(id: EggId): string {
  return EGGS.find((e) => e.id === id)?.name ?? id;
}
