import type { PropsWithChildren } from "react";
import { LayoutDashboard, CheckSquare, Timer, NotebookPen, Table2, Wallet, Settings, Search, Sparkles } from "lucide-react";
import type { NavKey } from "../../lib/store";
import "./shell.css";

const NAV: Array<{ key: NavKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: "dashboard", label: "Home", icon: LayoutDashboard },
  { key: "tasks", label: "Tasks", icon: CheckSquare },
  { key: "time", label: "Time", icon: Timer },
  { key: "notes", label: "Notes", icon: NotebookPen },
  { key: "sheets", label: "Sheets", icon: Table2 },
  { key: "finance", label: "Money", icon: Wallet },
  { key: "settings", label: "Settings", icon: Settings },
];

export function AppShell({ active, onNavigate, children, profileName }: PropsWithChildren<{ active: NavKey; onNavigate: (k: NavKey) => void; profileName: string }>) {
  return (
    <div className="app-shell">
      <aside className="rail glass-panel">
        <div className="brand-mark">AK</div>
        <nav className="rail-nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} className={`rail-item ${active === item.key ? "active" : ""}`} onClick={() => onNavigate(item.key)} title={item.label} aria-label={item.label}>
                <Icon size={20} />
                <span className="rail-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="shell-main">
        <header className="topbar glass-panel">
          <div>
            <div className="topbar-title">AkiToolkit</div>
            <div className="topbar-sub">Calm workspace for tasks, time, notes, sheets, and money</div>
          </div>
          <div className="topbar-actions">
            <div className="pill ghost command-pill" aria-label="Workspace owner">
              <Search size={16} />
              <span>{profileName}'s workspace</span>
            </div>
            <div className="avatar-pill">{profileName.slice(0,1).toUpperCase()}</div>
          </div>
        </header>
        <main className="content-area">{children}</main>
      </div>

      <button className="ai-orb glass-panel" aria-label="Aura AI (coming soon)" title="Aura AI coming soon">
        <Sparkles size={20} />
      </button>

      <nav className="mobile-nav glass-panel" aria-label="Primary">
        {NAV.filter((n) => ["dashboard", "tasks", "time", "notes", "finance"].includes(n.key)).map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.key} className={`mobile-nav-item ${active === item.key ? "active" : ""}`} onClick={() => onNavigate(item.key)}>
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
