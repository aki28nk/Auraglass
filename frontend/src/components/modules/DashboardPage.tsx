import { GlassCard } from "../ui/GlassCard";
import type { AppState, NavKey } from "../../lib/store";
import { fmtMoney, haptic } from "../../lib/store";

function localISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

export function DashboardPage({ state, onNavigate, onSelectDay }: { state: AppState; onNavigate: (k: NavKey) => void; onSelectDay:(d:number)=>void }) {
  const currency = state.profile?.currency ?? "INR";
  const openTasks = state.tasks.filter(t => !t.done);
  const doneTasks = state.tasks.filter(t => t.done);
  const income = state.txs.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
  const expense = state.txs.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);
  const recentNote = [...state.notes].sort((a,b)=> (b.pinned===a.pinned? b.updatedAt.localeCompare(a.updatedAt) : (b.pinned?1:-1)))[0];
  const mins = Math.floor(state.timer.secondsLeft/60).toString().padStart(2,"0");
  const secs = (state.timer.secondsLeft%60).toString().padStart(2,"0");

  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setHours(0,0,0,0);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });
  const activity = weekDays.map((d) => {
    const key = localISO(d);
    const tasks = state.tasks.filter(t => (t.createdAt || "").slice(0,10) === key).length;
    const txs = state.txs.filter(t => t.date === key).length;
    const notes = state.notes.filter(n => n.updatedAt.slice(0,10) === key).length;
    return { day: d.getDate(), label: d.toLocaleDateString("en", { weekday: "short" }).slice(0,1), count: tasks + txs + notes };
  });
  const maxActivity = Math.max(...activity.map(a => a.count), 1);
  const totalActivity = activity.reduce((a,b)=>a+b.count,0);
  const completion = state.tasks.length ? Math.round((doneTasks.length / state.tasks.length) * 100) : 0;
  const priorityRank = { High: 0, Medium: 1, Low: 2 } as const;
  const nextUp = [...openTasks].sort((a,b)=>priorityRank[a.priority]-priorityRank[b.priority]).slice(0,3);

  return (
    <div className="page-stack">
      <div className="page-header hero-header">
        <div>
          <p className="eyebrow">Your week</p>
          <h1 className="page-title">Hello, {state.profile?.name || "there"}</h1>
          <p className="page-sub">{state.profile?.focus || "Plan your next move."} Keep it simple and steady.</p>
          <div className="date-strip">
            {weekDays.map((d) => {
              const active = state.selectedDay === d.getDate();
              return (
                <button key={localISO(d)} className={`date-pill ${active?"active":""}`} onClick={()=>{haptic(6); onSelectDay(d.getDate());}} aria-pressed={active}>
                  <span>{d.toLocaleDateString("en", { weekday: "short" })}</span><strong>{d.getDate()}</strong>
                </button>
              );
            })}
          </div>
        </div>
        <button className="pill primary" onClick={() => {haptic(10); onNavigate("tasks");}}>+ Quick Add</button>
      </div>

      <div className="grid-cards">
        <GlassCard title="This Week" subtitle="Real activity from your tasks, notes and money" className="span-8" action={<span className="badge">{totalActivity} actions</span>}>
          {totalActivity === 0 ? (
            <div className="empty-state">
              <p>No activity yet this week.</p>
              <button className="pill ghost" onClick={()=>{haptic(6); onNavigate("tasks");}}>Add your first task</button>
            </div>
          ) : (
            <div className="momentum-chart" aria-label="Activity this week">
              {activity.map((a) => (
                <div key={a.day} className="momentum-col" title={`${a.day}: ${a.count} actions`}>
                  <div className="momentum-bar" style={{height:`${Math.max(10,(a.count/maxActivity)*100)}%`}} />
                  <span>{a.label}</span>
                  <small className="mono">{a.count}</small>
                </div>
              ))}
            </div>
          )}
          {state.tasks.length > 0 && (
            <div className="activity-progress">
              <div className="activity-progress-top"><span>Task completion</span><strong className="mono">{doneTasks.length}/{state.tasks.length} · {completion}%</strong></div>
              <div className="progress-track"><div className="progress-fill" style={{width:`${completion}%`}} /></div>
            </div>
          )}
        </GlassCard>

        <GlassCard title="Today's Focus" subtitle={`${openTasks.length} open · ${doneTasks.length} done`} className="span-4" action={<span className="badge">Tasks</span>}>
          {nextUp.length === 0 ? <p className="muted">No open tasks. Add one when you are ready.</p> : (
            <ul className="list-clean">
              {nextUp.map(t => (
                <li key={t.id} className="list-row"><span>{t.title}</span><span className={`badge ${t.priority==="High"?"warn":""}`}>{t.priority}</span></li>
              ))}
            </ul>
          )}
          <button className="pill ghost" style={{marginTop:12}} onClick={()=>{haptic(6); onNavigate("tasks");}}>Open tasks</button>
        </GlassCard>

        <GlassCard title="Money Snapshot" subtitle="Your records" className="span-4" action={<span className="badge">Money</span>}>
          <div className="kpi-row">
            <div><div className="kpi-label">Income</div><div className="metric-value mono">{fmtMoney(income, currency)}</div></div>
            <div><div className="kpi-label">Expense</div><div className="metric-value mono">{fmtMoney(expense, currency)}</div></div>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${income>0?Math.min(100,(expense/income)*100): (expense>0?100:0)}%` }} /></div>
          <p className="muted">Balance: <span className="mono">{fmtMoney(income-expense, currency)}</span></p>
        </GlassCard>

        <GlassCard title="Focus Timer" subtitle={state.timer.label} className="span-4" action={<span className="badge">{state.timer.running?"Running":"Paused"}</span>}>
          <div className="kpi mono" style={{fontSize:42}}>{mins}:{secs}</div>
          <p className="muted">{state.timer.running ? "Stay with it." : "Ready when you are."}</p>
          <button className="pill ghost" style={{marginTop:12}} onClick={()=>{haptic(6); onNavigate("time");}}>Open timer</button>
        </GlassCard>

        <GlassCard title="Recent Note" subtitle={recentNote ? "Your latest note" : "No notes yet"} className="span-4" action={<button className="pill ghost" onClick={() => {haptic(6); onNavigate("notes");}}>Open</button>}>
          {recentNote ? (
            <p style={{ margin: 0, lineHeight: 1.65 }}><strong>{recentNote.title}</strong><br /><span className="muted">{recentNote.body.slice(0,160) || "Empty note"}{recentNote.body.length > 160 ? "…" : ""}</span></p>
          ) : <p className="muted">Create a note to see it here.</p>}
        </GlassCard>
      </div>
    </div>
  );
}
