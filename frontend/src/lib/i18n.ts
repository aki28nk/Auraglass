import en, { type TranslationKey } from "./i18n/en";
import ta from "./i18n/ta";
import tanglish from "./i18n/tanglish";

export type Language = "en" | "ta" | "tanglish";
export type { TranslationKey };

export const LANGUAGES: Array<{ code: Language; label: string; native: string }> = [
  { code: "en", label: "English", native: "English" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "tanglish", label: "Tanglish", native: "Tanglish" },
];

export function localeFor(lang: Language): string {
  return lang === "ta" ? "ta-IN" : "en-IN";
}

const dicts: Record<Language, Record<TranslationKey, string>> = { en, ta, tanglish };

export function t(lang: Language, key: TranslationKey, vars?: Record<string, string | number>): string {
  const table = dicts[lang] || en;
  let text = table[key] ?? en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return text;
}
