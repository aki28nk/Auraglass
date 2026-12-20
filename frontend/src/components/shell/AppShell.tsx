import { useMemo, useRef, useState, type PropsWithChildren } from "react";
import {
  LayoutDashboard, CheckSquare, Timer, NotebookPen, Table2, Wallet, Settings,
  Sparkles, UserRound, ChevronLeft, MoreHorizontal, X, Sun, Moon, Monitor, Users,
} from "lucide-react";
import type { HumationConfig, NavKey, ThemeMode, Language } from "../../lib/store";
import { haptic } from "../../lib/store";
import { t, type TranslationKey } from "../../lib/i18n";
import { HumationAvatar } from "../ui/HumationAvatar";
import { discoverEgg } from "../../lib/eggs";
import "./shell.css";

type NavItem = { key: NavKey; label: TranslationKey; icon: typeof LayoutDashboard };

const PRIMARY_NAV: NavItem[] = [
  { key: "dashboard", label: "nav.home", icon: LayoutDashboard },
  { key: "tasks", label: "nav.tasks", icon: CheckSquare },
  { key: "notes", label: "nav.notes", icon: NotebookPen },
  { key: "finance", label: "nav.money", icon: Wallet },
  { key: "ledger", label: "nav.ledger", icon: Users },
  { key: "ai", label: "nav.ai", icon: Sparkles },
];

const TOOL_NAV: NavItem[] = [
  { key: "time", label: "nav.time", icon: Timer },
  { key: "sheets", label: "nav.budget", icon: Table2 },
  { key: "avatar", label: "nav.avatar", icon: UserRound },
  { key: "profile", label: "nav.profile", icon: UserRound },
  { key: "settings", label: "nav.settings", icon: Settings },
];

const ALL_NAV: NavItem[] = [...PRIMARY_NAV, ...TOOL_NAV];
const MOBILE_KEYS: NavKey[] = ["dashboard", "tasks", "notes", "finance"];

type MoreItem = NavItem & { hint: TranslationKey };

const MORE_ITEMS: MoreItem[] = [
  { key: "ai", label: "more.ai", hint: "more.aiHint", icon: Sparkles },
  { key: "time", label: "more.time", hint: "more.timeHint", icon: Timer },
  { key: "sheets", label: "more.budget", hint: "more.budgetHint", icon: Table2 },
  { key: "ledger", label: "more.ledger", hint: "more.ledgerHint", icon: Users },
  { key: "avatar", label: "more.avatar", hint: "more.avatarHint", icon: UserRound },
  { key: "profile", label: "more.profile", hint: "more.profileHint", icon: UserRound },
  { key: "settings", label: "more.settings", hint: "more.settingsHint", icon: Settings },
];

const THEME_NAMES: Record<ThemeMode, TranslationKey> = {
  light: "theme.light",
  dark: "theme.dark",
  amoled: "theme.amoled",
  auto: "theme.auto",
};

export function AppShell({
  lang, active, onNavigate, onBack, canBack, children, profileName, profileHumation, themeMode, onCycleThemeMode,
}: PropsWithChildren<{
  lang: Language;
  active: NavKey;
  onNavigate: (k: NavKey) => void;
  onBack: () => void;
  canBack: boolean;
  profileName: string;
  profileHumation?: HumationConfig;
  themeMode: ThemeMode;
  onCycleThemeMode: () => void;
}>) {
  const [moreOpen, setMoreOpen] = useState(false);
  // Random smooth gradient for the mini menu each time it opens.
  const moreSheetStyle = useMemo(() => {
    const angle = Math.floor(Math.random() * 360);
    return {
      background: [
        `linear-gradient(${angle}deg, color-mix(in oklab, var(--accent) 22%, var(--glass-fill-strong)), transparent 46%)`,
        `linear-gradient(${angle + 120}deg, color-mix(in oklab, var(--accent-2) 20%, var(--glass-fill)), transparent 50%)`,
        `linear-gradient(${angle + 240}deg, color-mix(in oklab, var(--accent-3) 22%, var(--glass-fill-strong)), transparent 54%)`,
        `linear-gradient(180deg, color-mix(in oklab, white 10%, transparent), transparent 30%, color-mix(in oklab, black 6%, transparent))`,
        `linear-gradient(180deg, var(--glass-fill-strong), var(--glass-fill))`,
      ].join(", "),
      backgroundSize: "220% 220%, 220% 220%, 220% 220%, 100% 100%, 100% 100%",
    } as React.CSSProperties;
  }, [moreOpen]);
  const [eggCount, setEggCount] = useState(0);
  const [eggMsg, setEggMsg] = useState("");
  const onTitleTap = () => {
    const n = eggCount + 1;
    setEggCount(n);
    if (n >= 5) {
      discoverEgg("title");
      setEggMsg(eggMsg ? "" : "Vanakkam Chennai! ✨ Singara style.");
      setEggCount(0);
      haptic(10);
      window.setTimeout(() => setEggMsg(""), 2600);
    }
  };
  const [logoSpin, setLogoSpin] = useState(false);
  const [logoSecret, setLogoSecret] = useState(false);
  const holdRef = useRef<number | null>(null);
  const holdFired = useRef(false);
  const [rickshaw, setRickshaw] = useState(false);
  const moneyTaps = useRef(0);
  const [moonPhases, setMoonPhases] = useState(false);
  const themeTaps = useRef(0);
  const startLogoHold = () => {
    if (holdRef.current) window.clearTimeout(holdRef.current);
    holdRef.current = window.setTimeout(() => {
      holdRef.current = null;
      holdFired.current = true;
      haptic(18);
      discoverEgg("logo");
      setLogoSpin(true);
      setLogoSecret(true);
      setEggMsg("Made with ☕ in Chennai");
      window.setTimeout(() => setLogoSpin(false), 1300);
      window.setTimeout(() => setLogoSecret(false), 2800);
      window.setTimeout(() => setEggMsg(""), 2800);
    }, 1400);
  };
  const cancelLogoHold = () => {
    if (holdRef.current) { window.clearTimeout(holdRef.current); holdRef.current = null; }
  };
  const onTitleClick = () => {
    if (holdFired.current) { holdFired.current = false; return; }
    onTitleTap();
  };
  const tap = (key: NavKey) => {
    haptic(8);
    setMoreOpen(false);
    if (key === "finance") {
      moneyTaps.current += 1;
      if (moneyTaps.current >= 5) {
        moneyTaps.current = 0;
        setRickshaw(true);
        window.setTimeout(() => setRickshaw(false), 4200);
      }
    }
    onNavigate(key);
  };
  const ThemeIcon = themeMode === "light" ? Sun : themeMode === "dark" ? Moon : Monitor;
  const moreActive = ["ai", "time", "sheets", "ledger", "avatar", "profile", "settings"].includes(active);

  const renderRailItem = (item: NavItem) => {
    const Icon = item.icon;
    const label = t(lang, item.label);
    return (
      <button
        key={item.key}
        className={`rail-item ${active === item.key ? "active" : ""}`}
        onClick={() => tap(item.key)}
        title={label}
        aria-label={label}
        aria-current={active === item.key ? "page" : undefined}
      >
        <span className="nav-icon-wrap"><Icon size={20} /></span>
        <span className="rail-label">{label}</span>
      </button>
    );
  };

  return (
    <div className="app-shell">
      <aside className="rail glass-panel">
        <div
          className={`brand-mark rail-brand ${logoSpin ? "logo-spin" : ""}`}
          role="button"
          tabIndex={0}
          aria-label="AkiToolkit logo"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); startLogoHold(); }}
          onPointerUp={cancelLogoHold}
          onPointerCancel={cancelLogoHold}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") startLogoHold(); }}
          onKeyUp={cancelLogoHold}
        >
          <svg width="24" height="24" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 44 L30 20 L34 20 L42 44" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M26.5 36 L37.5 36" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" opacity="0.85"/>
            <circle cx="32" cy="16.5" r="2.4" fill="currentColor" opacity="0.95"/>
          </svg>
          {logoSecret && <span className="logo-secret">Made with ☕ in Chennai</span>}
        </div>
        <p className="rail-section">{t(lang, "nav.primary")}</p>
        <nav className="rail-nav" aria-label={t(lang, "nav.primary")}>
          {PRIMARY_NAV.map(renderRailItem)}
        </nav>
        <div className="rail-divider" />
        <p className="rail-section">{t(lang, "nav.tools")}</p>
        <nav className="rail-nav" aria-label={t(lang, "nav.tools")}>
          {TOOL_NAV.map(renderRailItem)}
        </nav>
      </aside>

      <div className="shell-main">
        <header className="topbar glass-panel">
          <div className="topbar-left">
            {canBack && (
              <button
                className="pill ghost icon-pill bump-3d"
                onClick={() => { haptic(6); onBack(); }}
                aria-label={t(lang, "common.back")}
              >
                <ChevronLeft size={18} />
              </button>
            )}
            <div
              className={`topbar-titles ${logoSpin ? "logo-spin" : ""}`}
              role="button"
              tabIndex={0}
              onClick={onTitleClick}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); startLogoHold(); }}
              onPointerUp={cancelLogoHold}
              onPointerCancel={cancelLogoHold}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") startLogoHold(); }}
              onKeyUp={cancelLogoHold}
            >
              <div className="topbar-title">AkiToolkit</div>
              <div className="topbar-sub">{eggMsg || t(lang, "app.tagline")}</div>
            </div>
          </div>
          <div className="topbar-actions">
            <button
              className="pill ghost icon-pill bump-3d theme-accent-btn"
              onClick={() => {
                onCycleThemeMode();
                themeTaps.current += 1;
                if (themeTaps.current >= 10) {
                  themeTaps.current = 0;
                  setMoonPhases(true);
                  window.setTimeout(() => setMoonPhases(false), 3400);
                }
              }}
              title={t(lang, "theme.cycleHint")}
              aria-label={`${t(lang, "settings.theme")}: ${t(lang, THEME_NAMES[themeMode])}. ${t(lang, "theme.cycleHint")}`}
              style={{ color: "var(--accent)" }}
            >
              <ThemeIcon size={18} />
            </button>
            <button
              className="pill ghost command-pill bump-3d"
              onClick={() => tap("ai")}
              aria-label={t(lang, "nav.ai")}
            >
              <Sparkles size={16} />
              <span>{t(lang, "nav.ai")}</span>
            </button>
            <button
              className="avatar-pill bump-3d"
              onClick={() => tap("profile")}
              aria-label={`${t(lang, "nav.profile")}: ${profileName}`}
              title={profileName}
            >
              <HumationAvatar config={{...(profileHumation || { active:true, seed:"aki", selections:{head:"fluffy-bob",body:"cropped-shirt",bottom:"wide-pants",item:"none",glasses:"none"}, colors:{stroke:"#221b2e",hair:"#3a2a56",skin:"#f2c9a8",clothes:"#8b6fd6",bottom:"#2f2942"}, background:"transparent"}), active:true}} size={34} />
            </button>
          </div>
        </header>
        <main className="content-area">{children}</main>
      </div>

      <button
        className="ai-orb bump-3d"
        aria-label={t(lang, "nav.ai")}
        title={t(lang, "nav.ai")}
        onClick={() => tap("ai")}
      >
        <Sparkles size={22} />
      </button>

      <nav className="mobile-nav glass-panel" aria-label={t(lang, "nav.primary")}>
        {MOBILE_KEYS.map((key) => {
          const item = ALL_NAV.find((entry) => entry.key === key);
          if (!item) return null;
          const Icon = item.icon;
          const label = t(lang, item.label);
          return (
            <button
              key={item.key}
              className={`mobile-nav-item bump-3d ${active === item.key ? "active" : ""}`}
              onClick={() => tap(item.key)}
              aria-label={label}
              aria-current={active === item.key ? "page" : undefined}
            >
              <span className="mobile-icon-bubble"><Icon size={18} /></span>
              <span>{label}</span>
            </button>
          );
        })}
        <button
          className={`mobile-nav-item bump-3d ${moreActive ? "active" : ""}`}
          onClick={() => { haptic(6); setMoreOpen((value) => !value); }}
          aria-expanded={moreOpen}
          aria-label={t(lang, "nav.more")}
        >
          <span className="mobile-icon-bubble"><MoreHorizontal size={18} /></span>
          <span>{t(lang, "nav.more")}</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="more-overlay" onClick={() => setMoreOpen(false)}>
          <div
            className="more-sheet glass-panel more-sheet-flow"
            style={moreSheetStyle}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={t(lang, "more.title")}
          >
            <div className="more-head">
              <div>
                <strong>{t(lang, "more.title")}</strong>
                <p className="muted">{t(lang, "more.sub")}</p>
              </div>
              <button
                className="pill ghost icon-pill bump-3d"
                onClick={() => setMoreOpen(false)}
                aria-label={t(lang, "common.close")}
              >
                <X size={18} />
              </button>
            </div>
            <div className="more-grid">
              {MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.key} className="more-item bump-3d" onClick={() => tap(item.key)}>
                    <span className="more-icon"><Icon size={20} /></span>
                    <span>
                      <strong>{t(lang, item.label)}</strong>
                      <small>{t(lang, item.hint)}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {rickshaw && (
        <div className="rickshaw-ride" aria-hidden="true">
          <svg viewBox="0 0 140 80" width="120" height="69" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 62 L18 40 C18 30 26 24 36 24 L86 24 C96 24 104 30 108 40 L112 50 L112 62" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M30 24 L36 8 L96 8 L104 24" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M36 8 L92 8" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
            <rect x="26" y="36" width="26" height="18" rx="4" stroke="currentColor" strokeWidth="1.8" />
            <rect x="58" y="36" width="26" height="18" rx="4" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="36" cy="64" r="9" stroke="currentColor" strokeWidth="2.4" />
            <circle cx="96" cy="64" r="9" stroke="currentColor" strokeWidth="2.4" />
            <circle cx="36" cy="64" r="3" fill="currentColor" />
            <circle cx="96" cy="64" r="3" fill="currentColor" />
            <path d="M112 52 L122 52 L122 60 L112 60" stroke="currentColor" strokeWidth="2" />
            <path d="M14 30 L14 20 L24 20" stroke="var(--accent-2)" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )}
      {moonPhases && (
        <div className="moon-phases" aria-hidden="true">
          {["🌑","🌒","🌓","🌔","🌕","🌖","🌗","🌘"].map((m, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.18}s` }}>{m}</span>
          ))}
        </div>
      )}
    </div>
  );
}
