import { GlassCard } from "../ui/GlassCard";
import type { AppState, NavKey } from "../../lib/store";
import { fmtMoney, haptic } from "../../lib/store";

export function DashboardPage({ state, onNavigate, onSelectDay }: { state: AppState; onNavigate: (k: NavKey) => void; onSelectDay:(d:number)=>void }) {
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
      <div className="page-header hero-header">
        <div>
          <p className="eyebrow">Future roadmap</p>
          <h1 className="page-title">Hello, {state.profile?.name || "there"}</h1>
          <p className="page-sub">{state.profile?.focus || "Plan your next move."} Build skills, track momentum, stay calm.</p>
          <div className="date-strip">
            {Array.from({length:7}).map((_,i)=>{
              const day = new Date().getDate()- (new Date().getDay()===0?6:new Date().getDay()-1) + i;
              const d = day > 0 ? day : day + 30;
              const labels=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
              const active = state.selectedDay === d;
              return (
                <button key={i} className={`date-pill ${active?"active":""}`} onClick={()=>onSelectDay(d)} aria-pressed={active}>
                  <span>{labels[i]}</span><strong>{d}</strong>
                </button>
              );
            })}
          </div>
        </div>
        <button className="pill primary" onClick={() => {haptic(10); onNavigate("tasks");}}>+ Quick Add</button>
      </div>

      <div className="grid-cards">
        <GlassCard title="Roadmap Momentum" subtitle="Skill / milestone progress" className="span-8" action={<span className="badge">Planner</span>}>
          <div className="momentum-chart">
            {[38,62,45,78,56,84,66].map((h,i)=>(
              <div key={i} className="momentum-col"><div className="momentum-bar" style={{height:`${h}%`}} /><span>{["S","D","A","I","O","C","G"][i]}</span></div>
            ))}
          </div>
          <div className="roadmap-cards">
            {[{name:"System Design", pct: openTasks.length? Math.max(10, 100-openTasks.length*12): 12, note:"Architecture fundamentals"},
              {name:"AI Engineering", pct: 34, note:"Models, tools, agents"},
              {name:"Open Source", pct: 18, note:"Ship in public"}].map((r)=>(
              <div key={r.name} className="roadmap-card">
                <div className="roadmap-card-top"><strong>{r.name}</strong><span className="mono">{r.pct}%</span></div>
                <div className="muted" style={{fontSize:12, marginTop:4}}>{r.note}</div>
                <div className="progress-track" style={{marginTop:10}}><div className="progress-fill" style={{width:`${r.pct}%`}} /></div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard title="Today's Focus" subtitle={`${openTasks.length} open · ${doneTasks.length} done`} className="span-4" action={<span className="badge">Tasks</span>}>
          {openTasks.length === 0 ? <p className="muted">No tasks yet. Add your first milestone.</p> : (
            <ul className="list-clean">
              {openTasks.slice(0,4).map(t => (
                <li key={t.id} className="list-row"><span>{t.title}</span><span className={`badge ${t.priority==="High"?"warn":t.done?"success":""}`}>{t.priority}</span></li>
              ))}
            </ul>
          )}
          <button className="pill ghost" style={{marginTop:12}} onClick={()=>{haptic(6); onNavigate("tasks");}}>Open tasks</button>
        </GlassCard>

        <GlassCard title="Focus Timer" subtitle={state.timer.label} className="span-4" action={<span className="badge">{state.timer.running?"Running":"Paused"}</span>}>
          <div className="kpi mono" style={{fontSize:42}}>{mins}:{secs}</div>
          <p className="muted">{state.timer.running ? "Stay with it — you're doing great." : "Ready when you are."}</p>
          <button className="pill ghost" style={{marginTop:12}} onClick={()=>{haptic(6); onNavigate("time");}}>Open timer</button>
        </GlassCard>

        <GlassCard title="Money Snapshot" subtitle="Your records" className="span-4" action={<span className="badge">Finance</span>}>
          <div className="kpi-row">
            <div><div className="kpi-label">Income</div><div className="metric-value mono">{fmtMoney(income, currency)}</div></div>
            <div><div className="kpi-label">Expense</div><div className="metric-value mono">{fmtMoney(expense, currency)}</div></div>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${income>0?Math.min(100,(expense/income)*100): (expense>0?100:0)}%` }} /></div>
          <p className="muted">Balance: <span className="mono">{fmtMoney(income-expense, currency)}</span></p>
        </GlassCard>

        <GlassCard title="Recent Note" subtitle={recentNote ? "Your note" : "No notes yet"} className="span-6" action={<button className="pill ghost" onClick={() => {haptic(6); onNavigate("notes");}}>Open</button>}>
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
