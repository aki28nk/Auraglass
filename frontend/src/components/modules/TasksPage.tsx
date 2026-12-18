import { GlassCard } from "../ui/GlassCard";
const tasks = [
  { title: "Pay electricity bill", meta: "Today 9:00 AM · #finance", badge: "High" },
  { title: "Deep work: AuraGlass planning", meta: "Linked to Pomodoro · 50m", badge: "In progress" },
  { title: "Buy groceries", meta: "Inbox · #errands", badge: "Low" },
];
export function TasksPage() {
  return (
    <div className="page-stack">
      <div className="page-header"><div><h1 className="page-title">Tasks & Reminders</h1><p className="page-sub">Capture, schedule, and complete with calm clarity.</p></div><button className="pill primary">New Task</button></div>
      <div className="grid-cards">
        <GlassCard title="Today" subtitle="Smart list" className="span-8">
          <ul className="list-clean">{tasks.map(t => <li key={t.title} className="list-row"><div><div>{t.title}</div><div className="muted" style={{fontSize:12, marginTop:4}}>{t.meta}</div></div><span className="badge">{t.badge}</span></li>)}</ul>
        </GlassCard>
        <GlassCard title="Views" subtitle="Scaffolded" className="span-4">
          <div className="chip-wrap">{["Inbox","Today","Upcoming","Priority Matrix","Calendar","Habits"].map(v => <span key={v} className="chip">{v}</span>)}</div>
        </GlassCard>
      </div>
    </div>
  );
}
