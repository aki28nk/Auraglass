import { useState } from "react";
import {
  CheckSquare, NotebookPen, Wallet, Timer, Sparkles, ListChecks, Brain, Zap,
  ShieldCheck, Lock, Languages, Palette, ChevronRight, ChevronLeft, Check,
} from "lucide-react";
import { Avatar } from "@humation/react";
import { humation1 } from "@humation/assets-humation-1";
import { HumationAvatar, HUMATION_HEADS, HUMATION_BODIES, HUMATION_GLASSES } from "../ui/HumationAvatar";
import {
  APP_VERSION, ACCENTS, haptic, DEFAULT_HUMATION, normalizeHumation,
  type AccentKey, type ThemeMode, type Language, type HumationConfig,
} from "../../lib/store";
import { LANGUAGES, t, type TranslationKey } from "../../lib/i18n";

const ACCENT_KEYS: AccentKey[] = ["lilac", "rose", "mint", "amber", "ocean", "mylapore", "maravali", "temple", "chettinad", "tamilsilk", "kumbakonam", "palani", "thanjavur", "silambu", "trichy", "chennai"];
const ACCENT_NAMES: Record<AccentKey, TranslationKey> = {
  lilac: "accent.lilac",
  rose: "accent.rose",
  mint: "accent.mint",
  amber: "accent.amber",
  ocean: "accent.ocean",
  mylapore: "accent.mylapore",
  maravali: "accent.maravali",
  temple: "accent.temple",
  chettinad: "accent.chettinad",
  tamilsilk: "accent.tamilsilk",
  kumbakonam: "accent.kumbakonam",
  palani: "accent.palani",
  thanjavur: "accent.thanjavur",
  silambu: "accent.silambu",
  trichy: "accent.trichy",
  chennai: "accent.chennai",
  coffee: "accent.coffee",
};
const THEME_MODES: ThemeMode[] = ["light", "dark", "amoled", "auto"];
const THEME_NAMES: Record<ThemeMode, TranslationKey> = {
  light: "theme.light",
  dark: "theme.dark",
  amoled: "theme.amoled",
  auto: "theme.auto",
};

function LanguagePicker({ lang, onChange }: { lang: Language; onChange: (l: Language) => void }) {
  return (
    <div className="lang-picker" role="group" aria-label={t(lang, "onboard.language")}>
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          type="button"
          className={`lang-pill ${lang === item.code ? "active" : ""}`}
          aria-pressed={lang === item.code}
          onClick={() => { haptic(6); onChange(item.code); }}
        >
          {item.native}
        </button>
      ))}
    </div>
  );
}

function humationLabel(v: string) {
  return v.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export function OnboardingPage({
  lang, themeMode, accent, onLanguageChange, onThemeModeChange, onAccentChange, onComplete,
}: {
  lang: Language;
  themeMode: ThemeMode;
  accent: AccentKey;
  onLanguageChange: (lang: Language) => void;
  onThemeModeChange: (mode: ThemeMode) => void;
  onAccentChange: (accent: AccentKey) => void;
  onComplete: (name: string, currency: "INR" | "USD", focus: string, humation?: HumationConfig) => void;
}) {
  const [phase, setPhase] = useState<"intro" | "setup">("intro");
  const [slide, setSlide] = useState(0);
  const [name, setName] = useState("");
  const [focus, setFocus] = useState("");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [humation, setHumation] = useState<HumationConfig>({ ...DEFAULT_HUMATION, active: true });

  const patchHumation = (patch: Partial<HumationConfig>) => {
    setHumation((h) => {
      const next: HumationConfig = { ...h, ...patch, selections: { ...h.selections, ...(patch.selections || {}) }, colors: { ...h.colors, ...(patch.colors || {}) } };
      return normalizeHumation(next);
    });
  };



  const slides: Array<{
    title: string;
    body: string;
    tone: string;
    core: React.ReactNode;
    icons: Array<typeof CheckSquare>;
  }> = [
    {
      title: t(lang, "intro.s0Title"),
      body: t(lang, "intro.s0Body"),
      tone: "a",
      core: <span className="hero-monogram" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 64 64" fill="none"><path d="M22 44 L30 20 L34 20 L42 44" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M26.5 36 L37.5 36" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" opacity="0.85"/><circle cx="32" cy="16.5" r="2.4" fill="currentColor"/></svg></span>,
      icons: [CheckSquare, NotebookPen, Wallet, Timer],
    },
    {
      title: t(lang, "intro.s1Title"),
      body: t(lang, "intro.s1Body"),
      tone: "b",
      core: <Sparkles size={46} />,
      icons: [ListChecks, Brain, Zap, NotebookPen],
    },
    {
      title: t(lang, "intro.s2Title"),
      body: t(lang, "intro.s2Body"),
      tone: "c",
      core: <ShieldCheck size={46} />,
      icons: [Lock, Languages, Palette, CheckSquare],
    },
  ];

  if (phase === "intro") {
    const current = slides[slide];
    const last = slide === slides.length - 1;
    return (
      <div className="intro-wrap">
        <div className="intro-top">
          <div className="intro-brand">
            <span className="brand-mark small" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 64 64" fill="none"><path d="M22 44 L30 20 L34 20 L42 44" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><path d="M26.5 36 L37.5 36" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.85"/><circle cx="32" cy="16.5" r="2.8" fill="currentColor"/></svg></span>
            <span>AkiToolkit</span>
          </div>
          <button
            className="pill ghost small"
            type="button"
            onClick={() => { haptic(6); setPhase("setup"); }}
          >
            {t(lang, "intro.skip")}
          </button>
        </div>

        <div className="intro-lang-row">
          <span className="muted">{t(lang, "onboard.language")}</span>
          <LanguagePicker lang={lang} onChange={onLanguageChange} />
        </div>

        <div key={slide} className={`intro-stage tone-${current.tone}`}>
          <div className="intro-hero" aria-hidden="true">
            <span className="hero-glow" />
            <span className="hero-ring r1" />
            <span className="hero-ring r2" />
            <div className="hero-core">{current.core}</div>
            {current.icons.map((Icon, index) => (
              <span key={index} className={`hero-chip c${index + 1}`}>
                <Icon size={20} />
              </span>
            ))}
          </div>
          <div className="intro-copy">
            <h1 className="intro-title">{current.title}</h1>
            <p className="intro-body">{current.body}</p>
          </div>
        </div>

        <div className="intro-dots" aria-hidden="true">
          {slides.map((_, index) => (
            <span key={index} className={`intro-dot ${index === slide ? "active" : ""}`} />
          ))}
        </div>

        <div className="intro-actions">
          {slide > 0 ? (
            <button
              className="pill ghost with-icon"
              type="button"
              onClick={() => { haptic(6); setSlide((value) => Math.max(0, value - 1)); }}
            >
              <ChevronLeft size={16} /> {t(lang, "intro.back")}
            </button>
          ) : <span />}
          <button
            className="pill primary with-icon intro-next"
            type="button"
            onClick={() => {
              haptic(10);
              if (last) setPhase("setup");
              else setSlide((value) => value + 1);
            }}
          >
            {last ? t(lang, "intro.start") : t(lang, "intro.next")}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="onboard-wrap setup-wrap">
      <div className="onboard-card glass-panel onboard-enter setup-card">
        <div className="setup-head">
          <div className="brand-mark" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 64 64" fill="none"><path d="M22 44 L30 20 L34 20 L42 44" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M26.5 36 L37.5 36" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" opacity="0.85"/><circle cx="32" cy="16.5" r="2.4" fill="currentColor"/></svg></div>
          <button
            className="pill ghost small with-icon"
            type="button"
            onClick={() => { haptic(6); setPhase("intro"); setSlide(0); }}
          >
            <ChevronLeft size={15} /> {t(lang, "intro.back")}
          </button>
        </div>
        <div className="setup-progress" aria-hidden="true"><span /></div>
        <p className="eyebrow">AkiToolkit</p>
        <h1 className="page-title setup-title">{t(lang, "onboard.title")}</h1>
        <p className="page-sub setup-sub">{t(lang, "onboard.sub")}</p>

        <div className="setup-section reveal-1">
          <span className="setup-label">{t(lang, "onboard.language")}</span>
          <LanguagePicker lang={lang} onChange={onLanguageChange} />
        </div>

        <div className="reveal-2">
          <label className="field">
            <span>{t(lang, "onboard.name")}</span>
            <input
              className="input-glass"
              placeholder={t(lang, "onboard.namePh")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="field">
            <span>{t(lang, "onboard.focus")}</span>
            <input
              className="input-glass"
              placeholder={t(lang, "onboard.focusPh")}
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
            />
          </label>
        </div>

        <div className="form-stack reveal-3">
          <div className="field">
            <span>{t(lang, "onboard.currency")}</span>
            <div className="chip-wrap">
              {(["INR", "USD"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`chip chip-btn ${currency === code ? "active" : ""}`}
                  onClick={() => { haptic(6); setCurrency(code); }}
                >
                  {t(lang, code === "INR" ? "common.currency.inr" : "common.currency.usd")}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span>{t(lang, "onboard.theme")}</span>
            <div className="chip-wrap">
              {THEME_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`chip chip-btn ${themeMode === mode ? "active" : ""}`}
                  onClick={() => { haptic(6); onThemeModeChange(mode); }}
                >
                  {t(lang, THEME_NAMES[mode])}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span>{t(lang, "onboard.accentLabel")}</span>
            <div className="accent-picker" role="group" aria-label={t(lang, "onboard.accentLabel")}>
              {ACCENT_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`accent-swatch ${accent === key ? "active" : ""}`}
                  aria-pressed={accent === key}
                  onClick={() => { haptic(6); onAccentChange(key); }}
                >
                  <span
                    className="accent-dot"
                    style={{ background: `linear-gradient(135deg, ${ACCENTS[key].accent2}, ${ACCENTS[key].accent})` }}
                  />
                  <span>{t(lang, ACCENT_NAMES[key])}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span>{t(lang, "onboard.avatar")}</span>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap", marginTop: 8 }}>
              <div style={{ flex: "0 0 auto" }}><HumationAvatar config={humation} size={120} /></div>
              <div style={{ flex: "1 1 220px", minWidth: 0 }}>
                <div className="avatar-group">
                  <span className="avatar-group-label">{t(lang, "humation.head")}</span>
                  <div className="chip-wrap avatar-visual-options">
                    {HUMATION_HEADS.slice(0, 8).map((v) => (
                      <button key={v} type="button" className={`chip chip-btn avatar-chip avatar-visual-chip ${humation.selections.head===v?"active":""}`} aria-pressed={humation.selections.head===v} title={humationLabel(v)} onClick={() => { haptic(6); patchHumation({ selections: { ...humation.selections, head: v } }); }}>
                        <span className="avatar-option-img" aria-hidden="true"><Avatar assets={humation1} selections={{ head: v }} colors={humation.colors as any} background="transparent" size={44} /></span>
                        <span className="avatar-option-label">{humationLabel(v)}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="avatar-group" style={{ marginTop: 10 }}>
                  <span className="avatar-group-label">{t(lang, "humation.top")}</span>
                  <div className="chip-wrap avatar-visual-options">
                    {HUMATION_BODIES.slice(0, 6).map((v) => (
                      <button key={v} type="button" className={`chip chip-btn avatar-chip avatar-visual-chip ${humation.selections.body===v?"active":""}`} aria-pressed={humation.selections.body===v} title={humationLabel(v)} onClick={() => { haptic(6); patchHumation({ selections: { ...humation.selections, body: v } }); }}>
                        <span className="avatar-option-img" aria-hidden="true"><Avatar assets={humation1} selections={{ body: v }} colors={humation.colors as any} background="transparent" size={44} /></span>
                        <span className="avatar-option-label">{humationLabel(v)}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <button type="button" className="pill ghost" style={{ marginTop: 10 }} onClick={() => { haptic(8); patchHumation({ selections: { ...humation.selections, head: HUMATION_HEADS[Math.floor(Math.random()*HUMATION_HEADS.length)], body: HUMATION_BODIES[Math.floor(Math.random()*HUMATION_BODIES.length)], glasses: HUMATION_GLASSES[Math.floor(Math.random()*HUMATION_GLASSES.length)] } }); }}>{t(lang, "profile.avatarRandom")}</button>
              </div>
            </div>
          </div>
        </div>

        <button
          className="pill primary with-icon setup-submit"
          type="button"
          onClick={() => { haptic(12); onComplete(name, currency, focus, { ...humation, active: true }); }}
        >
          <Check size={18} /> {t(lang, "onboard.finish")}
        </button>
        <p className="muted setup-note">{t(lang, "onboard.note", { version: APP_VERSION })}</p>
      </div>
    </div>
  );
}
