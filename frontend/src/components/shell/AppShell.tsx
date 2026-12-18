import { useState, type PropsWithChildren } from "react";
import { LayoutDashboard, CheckSquare, Timer, NotebookPen, Table2, Wallet, Settings, Sparkles, UserRound, ChevronLeft, MoreHorizontal, X, Sun, Moon, Monitor } from "lucide-react";
import type { NavKey, ThemeMode } from "../../lib/store";
import { haptic } from "../../lib/store";
import "./shell.css";

const NAV: Array<{ key: NavKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: "dashboard", label: "Home", icon: LayoutDashboard },
  { key: "tasks", label: "Tasks", icon: CheckSquare },
  { key: "time", label: "Time", icon: Timer },
  { key: "notes", label: "Notes", icon: NotebookPen },
  { key: "sheets", label: "Sheets", icon: Table2 },
  { key: "finance", label: "Money", icon: Wallet },
  { key: "ai", label: "Aki AI", icon: Sparkles },
  { key: "profile", label: "Profile", icon: UserRound },
  { key: "settings", label: "Settings", icon: Settings },
];

export function AppShell({ active, onNavigate, onBack, canBack, children, profileName, themeMode, onCycleThemeMode }: PropsWithChildren<{ active: NavKey; onNavigate: (k: NavKey) => void; onBack: ()=>void; canBack:boolean; profileName: string; themeMode: ThemeMode; onCycleThemeMode: ()=>void }>) {
  const [moreOpen, setMoreOpen] = useState(false);
  const tap = (k: NavKey) => { haptic(8); setMoreOpen(false); onNavigate(k); };
  const ThemeIcon = themeMode === "light" ? Sun : themeMode === "dark" ? Moon : Monitor;
  const moreActive = ["sheets", "ai", "profile", "settings"].includes(active);
  return (
    <div className="app-shell">
      <aside className="rail glass-panel">
        <div className="brand-mark">AK</div>
        <nav className="rail-nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} className={`rail-item ${active === item.key ? "active" : ""}`} onClick={() => tap(item.key)} title={item.label} aria-label={item.label}>
                <span className="nav-icon-wrap"><Icon size={20} /></span>
                <span className="rail-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="shell-main">
        <header className="topbar glass-panel">
          <div className="topbar-left">
            {canBack && <button className="pill ghost icon-pill" onClick={()=>{haptic(6); onBack();}} aria-label="Back"><ChevronLeft size={18}/></button>}
            <div>
              <div className="topbar-title">AkiToolkit</div>
              <div className="topbar-sub">Plan. Build. Grow.</div>
            </div>
          </div>
          <div className="topbar-actions">
            <button className="pill ghost icon-pill" onClick={onCycleThemeMode} title={`Theme: ${themeMode}`} aria-label={`Theme: ${themeMode}. Tap to change.`}>
              <ThemeIcon size={18} />
            </button>
            <button className="pill ghost command-pill" onClick={()=>tap("ai")} aria-label="Open AI">
              <Sparkles size={16} />
              <span>Aki AI</span>
            </button>
            <button className="avatar-pill" onClick={()=>tap("profile")} aria-label="Profile">{profileName.slice(0,1).toUpperCase()}</button>
          </div>
        </header>
        <main className="content-area">{children}</main>
      </div>

      <button className="ai-orb glass-panel" aria-label="Open Aki AI" title="Aki AI" onClick={()=>tap("ai")}>
        <Sparkles size={20} />
      </button>

      <nav className="mobile-nav glass-panel" aria-label="Primary">
        {NAV.filter((n) => ["dashboard", "tasks", "time", "notes", "finance"].includes(n.key)).map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button key={item.key} className={`mobile-nav-item ${isActive ? "active" : ""}`} onClick={() => tap(item.key)}>
              <span className="mobile-icon-bubble">{Icon && <Icon size={18} />}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
        <button className={`mobile-nav-item ${moreActive ? "active" : ""}`} onClick={() => { haptic(6); setMoreOpen(v => !v); }} aria-expanded={moreOpen} aria-label="More">
          <span className="mobile-icon-bubble"><MoreHorizontal size={18} /></span>
          <span>More</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="more-overlay" onClick={() => setMoreOpen(false)}>
          <div className="more-sheet glass-panel" onClick={e => e.stopPropagation()} role="dialog" aria-label="More options">
            <div className="more-head">
              <div>
                <strong>More</strong>
                <p className="muted">Simple shortcuts</p>
              </div>
              <button className="pill ghost icon-pill" onClick={() => setMoreOpen(false)} aria-label="Close"><X size={18} /></button>
            </div>
            <div className="more-grid">
              {[
                { key: "ai" as NavKey, label: "Aki AI", hint: "Assistant", icon: Sparkles },
                { key: "sheets" as NavKey, label: "Budget sheet", hint: "Plan spending", icon: Table2 },
                { key: "profile" as NavKey, label: "Profile", hint: "Your details", icon: UserRound },
                { key: "settings" as NavKey, label: "Settings & theme", hint: "Light, dark, auto", icon: Settings },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <button key={item.key} className="more-item" onClick={() => tap(item.key)}>
                    <span className="more-icon"><Icon size={20} /></span>
                    <span><strong>{item.label}</strong><small>{item.hint}</small></span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
