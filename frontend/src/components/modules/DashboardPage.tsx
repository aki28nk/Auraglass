import { GlassCard } from "../ui/GlassCard";
import type { NavKey } from "../shell/AppShell";

export function DashboardPage({ onNavigate }: { onNavigate: (k: NavKey) => void }) {
  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good evening, Demo</h1>
          <p className="page-sub">Your calm command center. Everything is in one place.</p>
        </div>
        <button className="pill primary" onClick={() => onNavigate("tasks")}>Quick Add</button>
      </div>

      <div className="grid-cards">
        <GlassCard title="Today's Focus" subtitle="3 tasks due today" className="span-4" action={<span className="badge">Tasks</span>}>
          <ul className="list-clean">
            <li className="list-row"><span>Pay electricity bill</span><span className="badge warn">High</span></li>
            <li className="list-row"><span>Deep work: AuraGlass planning</span><span className="badge">In progress</span></li>
            <li className="list-row"><span>Buy groceries</span><span className="badge success">Easy</span></li>
          </ul>
        </GlassCard>

        <GlassCard title="Active Timer" subtitle="Pomodoro linked to a task" className="span-4" action={<span className="badge">Focus</span>}>
          <div className="kpi mono">24:18</div>
          <p className="muted">Deep Work · Round 2 of 4</p>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <button className="pill primary">Pause</button>
            <button className="pill ghost">Reset</button>
          </div>
        </GlassCard>

        <GlassCard title="Money Snapshot" subtitle="This month" className="span-4" action={<span className="badge">Finance</span>}>
          <div className="kpi-row">
            <div><div className="kpi-label">Income</div><div className="metric-value mono">$1,500</div></div>
            <div><div className="kpi-label">Expense</div><div className="metric-value mono">$240</div></div>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: "32%" }} /></div>
          <p className="muted">Food budget: $24 / $300 used</p>
        </GlassCard>

        <GlassCard title="Pinned Sheet" subtitle="Monthly Budget" className="span-6" action={<button className="pill ghost" onClick={() => onNavigate("sheets")}>Open</button>}>
          <div className="mini-table">
            <div className="mini-table-head"><span>Category</span><span>Planned</span><span>Actual</span></div>
            <div className="mini-table-row"><span>Food</span><span className="mono">$300.00</span><span className="mono">$240.00</span></div>
            <div className="mini-table-row"><span>Transport</span><span className="mono">$120.00</span><span className="mono">$60.00</span></div>
          </div>
        </GlassCard>

        <GlassCard title="Recent Note" subtitle="Pinned from Knowledge Hub" className="span-6" action={<button className="pill ghost" onClick={() => onNavigate("notes")}>Open</button>}>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            <strong>AuraGlass Ideas</strong><br />
            <span className="muted">Build a calm liquid-glass workspace. Link to [[Budget Planner]]. Keep modules connected and offline-safe.</span>
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
