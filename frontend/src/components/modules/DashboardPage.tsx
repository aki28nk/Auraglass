import { GlassCard } from "../ui/GlassCard";
import type { AppState, NavKey } from "../../lib/store";
import { fmtMoney } from "../../lib/store";

export function DashboardPage({ state, onNavigate }: { state: AppState; onNavigate: (k: NavKey) => void }) {
  const currency = state.profile?.currency ?? "INR";
  const openTasks = state.tasks.filter(t => !t.done);
  const doneTasks = state.tasks.filter(t => t.done);
  const income = state.txs.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
  const expense = state.txs.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);
  const recentNote = [...state.notes].sort((a,b)=> (b.pinned===a.pinned? b.updatedAt.localeCompare(a.updatedAt) : (b.pinned?1:-1)))[0];
  const mins = Math.floor(state.timer.secondsLeft/60).toString().padStart(2,"0");
  const secs = (state.timer.secondsLeft%60).toString().padStart(2,"0");

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hello, {state.profile?.name || "there"}</h1>
          <p className="page-sub">{state.profile?.focus || "Your calm command center."} Everything is in one place.</p>
        </div>
        <button className="pill primary" onClick={() => onNavigate("tasks")}>Quick Add</button>
      </div>

      <div className="grid-cards">
        <GlassCard title="Today's Focus" subtitle={`${openTasks.length} open · ${doneTasks.length} done`} className="span-4" action={<span className="badge">Tasks</span>}>
          {openTasks.length === 0 ? <p className="muted">No tasks yet. Add your first task.</p> : (
            <ul className="list-clean">
              {openTasks.slice(0,4).map(t => (
                <li key={t.id} className="list-row"><span>{t.title}</span><span className={`badge ${t.priority==="High"?"warn":t.done?"success":""}`}>{t.priority}</span></li>
              ))}
            </ul>
          )}
          <button className="pill ghost" style={{marginTop:12}} onClick={()=>onNavigate("tasks")}>Open tasks</button>
        </GlassCard>

        <GlassCard title="Focus Timer" subtitle={state.timer.label} className="span-4" action={<span className="badge">{state.timer.running?"Running":"Paused"}</span>}>
          <div className="kpi mono" style={{fontSize:42}}>{mins}:{secs}</div>
          <p className="muted">{state.timer.running ? "Stay with it — you're doing great." : "Ready when you are."}</p>
          <button className="pill ghost" style={{marginTop:12}} onClick={()=>onNavigate("time")}>Open timer</button>
        </GlassCard>

        <GlassCard title="Money Snapshot" subtitle="Your records" className="span-4" action={<span className="badge">Finance</span>}>
          <div className="kpi-row">
            <div><div className="kpi-label">Income</div><div className="metric-value mono">{fmtMoney(income, currency)}</div></div>
            <div><div className="kpi-label">Expense</div><div className="metric-value mono">{fmtMoney(expense, currency)}</div></div>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${income>0?Math.min(100,(expense/income)*100): (expense>0?100:0)}%` }} /></div>
          <p className="muted">Balance: <span className="mono">{fmtMoney(income-expense, currency)}</span></p>
        </GlassCard>

        <GlassCard title="Recent Note" subtitle={recentNote ? "Your note" : "No notes yet"} className="span-6" action={<button className="pill ghost" onClick={() => onNavigate("notes")}>Open</button>}>
          {recentNote ? (
            <p style={{ margin: 0, lineHeight: 1.7 }}><strong>{recentNote.title}</strong><br /><span className="muted">{recentNote.body.slice(0,140) || "Empty note"}</span></p>
          ) : <p className="muted">Create a note to see it here.</p>}
        </GlassCard>

        <GlassCard title="Quick Overview" subtitle="Live from your data" className="span-6">
          <div className="mini-stats">
            <div className="mini-stat"><div className="kpi-label">Tasks</div><div className="metric-value mono">{state.tasks.length}</div></div>
            <div className="mini-stat"><div className="kpi-label">Transactions</div><div className="metric-value mono">{state.txs.length}</div></div>
            <div className="mini-stat"><div className="kpi-label">Notes</div><div className="metric-value mono">{state.notes.length}</div></div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
