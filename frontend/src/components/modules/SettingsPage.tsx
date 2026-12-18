import { GlassCard } from "../ui/GlassCard";
import type { AppState } from "../../lib/store";

export function SettingsPage({ state, onThemeChange, onUpdateProfile }: { state: AppState; onThemeChange: (t: AppState["theme"]) => void; onUpdateProfile: (p: {name?: string; focus?: string; currency?: "INR"|"USD"}) => void; }) {
  const p = state.profile!;
  return (
    <div className="page-stack">
      <div className="page-header"><div><h1 className="page-title">Settings</h1><p className="page-sub">Make AkiToolkit yours.</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Profile" subtitle="Used across the app" className="span-6">
          <div className="form-stack">
            <label className="field"><span>Name</span>
              <input className="input-glass" value={p.name} onChange={e=>onUpdateProfile({name:e.target.value})} />
            </label>
            <label className="field"><span>Focus</span>
              <input className="input-glass" value={p.focus} onChange={e=>onUpdateProfile({focus:e.target.value})} />
            </label>
            <label className="field"><span>Currency</span>
              <div className="chip-wrap">
                {(["INR","USD"] as const).map(c => (
                  <button key={c} className={`chip chip-btn ${p.currency===c?"active":""}`} onClick={()=>onUpdateProfile({currency:c})}>{c==="INR"?"₹ INR (Rupees)":"$ USD"}</button>
                ))}
              </div>
            </label>
          </div>
        </GlassCard>
        <GlassCard title="Theme" subtitle="Live preview" className="span-6">
          <div className="chip-wrap">
            {[
              ["frosted-light","Frosted Light"],
              ["translucent-dark","Translucent Dark"],
              ["amoled-glass","AMOLED Glass"],
              ["coloros-pastel","ColorOS Pastel"]
            ].map(([value,label]) => (
              <button key={value} className={`chip chip-btn ${state.theme===value?"active":""}`} onClick={() => onThemeChange(value as AppState["theme"])}>{label}</button>
            ))}
          </div>
          <p className="muted" style={{marginTop:16}}>Theme and your data are saved on this device.</p>
          <div className="setting-row" style={{marginTop:10}}><span>App</span><span className="mono">AkiToolkit</span></div>
          <div className="setting-row"><span>Version</span><span className="mono">v1.1.0</span></div>
        </GlassCard>
      </div>
    </div>
  );
}
