import { GlassCard } from "../ui/GlassCard";
export function TimePage() {
  return (
    <div className="page-stack">
      <div className="page-header"><div><h1 className="page-title">Time Suite</h1><p className="page-sub">Stopwatch, timers, alarms, and Pomodoro — drift-safe by design.</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Pomodoro Focus" subtitle="Linked to “Deep work: AuraGlass planning”" className="span-6">
          <div className="kpi mono" style={{fontSize:48}}>24:18</div>
          <p className="muted">Focus phase · Round 2/4</p>
          <div style={{display:"flex", gap:8, marginTop:14}}><button className="pill primary">Pause</button><button className="pill ghost">Skip</button><button className="pill ghost">Reset</button></div>
        </GlassCard>
        <GlassCard title="Stopwatch" subtitle="Monotonic timestamp based" className="span-6">
          <div className="kpi mono" style={{fontSize:42}}>00:12.84</div>
          <p className="muted">Lap 2 · fastest split highlighted (implementation pending)</p>
          <div style={{display:"flex", gap:8, marginTop:14}}><button className="pill primary">Start</button><button className="pill ghost">Lap</button></div>
        </GlassCard>
        <GlassCard title="Timer Presets" subtitle="Reusable" className="span-12">
          <div className="chip-wrap">{["Tea 3m","Workout 45s","Deep Work 50m","+1m","+5m"].map(v => <span key={v} className="chip">{v}</span>)}</div>
        </GlassCard>
      </div>
    </div>
  );
}
