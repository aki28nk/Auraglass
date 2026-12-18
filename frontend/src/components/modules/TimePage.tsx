import { GlassCard } from "../ui/GlassCard";
import type { AppState } from "../../lib/store";
import { haptic } from "../../lib/store";

function fmtTime(total: number) {
  const m = Math.floor(total / 60).toString().padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function TimePage({ state, onStart, onPause, onReset, onSetSeconds }: {
  state: AppState; onStart: ()=>void; onPause: ()=>void; onReset:(s?:number)=>void; onSetSeconds:(s:number)=>void;
}) {
  const presets = [
    { label: "Focus 25m", secs: 25*60 },
    { label: "Short break 5m", secs: 5*60 },
    { label: "Long break 15m", secs: 15*60 },
    { label: "Deep work 50m", secs: 50*60 },
  ];
  return (
    <div className="page-stack">
      <div className="page-header"><div><p className="eyebrow">Focus & momentum</p><h1 className="page-title">Time Suite</h1><p className="page-sub">Simple focus timer that actually works.</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Focus Timer" subtitle={state.timer.running ? "Running..." : "Paused"} className="span-6">
          <div className="kpi mono" style={{fontSize:56}}>{fmtTime(state.timer.secondsLeft)}</div>
          <p className="muted">{state.timer.label}</p>
          <div style={{display:"flex", gap:8, marginTop:14, flexWrap:"wrap"}}>
            {!state.timer.running ? (
              <button className="pill primary" onClick={()=>{haptic(8); onStart();}}>Start</button>
            ) : (
              <button className="pill primary" onClick={()=>{haptic(8); onPause();}}>Pause</button>
            )}
            <button className="pill ghost" onClick={()=>{haptic(8); onReset(25*60);}}>Reset 25m</button>
          </div>
        </GlassCard>
        <GlassCard title="Presets" subtitle="Tap to set timer" className="span-6">
          <div className="chip-wrap">
            {presets.map(p => (
              <button key={p.label} className="chip chip-btn" onClick={() => {haptic(6); onSetSeconds(p.secs);}}>{p.label}</button>
            ))}
          </div>
          <p className="muted" style={{marginTop:14}}>Pick a preset, then press Start. Timer keeps counting while you use the app.</p>
        </GlassCard>
      </div>
    </div>
  );
}
