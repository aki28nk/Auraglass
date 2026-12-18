import { GlassCard } from "../ui/GlassCard";
import { APP_VERSION, haptic, type AppState, type NavKey } from "../../lib/store";

export function SettingsPage({ state, onThemeModeChange, onUpdateProfile, onNavigate }: {
  state: AppState;
  onThemeModeChange:(m:AppState["themeMode"])=>void;
  onUpdateProfile: (p: {name?: string; focus?: string; currency?: "INR"|"USD"}) => void;
  onNavigate: (k: NavKey) => void;
}) {
  const p = state.profile!;
  return (
    <div className="page-stack">
      <div className="page-header"><div><p className="eyebrow">Preferences</p><h1 className="page-title">Settings</h1><p className="page-sub">Simple controls for how AkiToolkit looks and feels.</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Theme" subtitle="Light, dark, or follow your phone" className="span-6">
          <div className="chip-wrap">
            {(["light","dark","auto"] as const).map(m => (
              <button key={m} className={`chip chip-btn ${state.themeMode===m?"active":""}`} onClick={()=>{haptic(6); onThemeModeChange(m);}}>
                {m==="auto"?"Auto (System)":m==="dark"?"Dark":"Light"}
              </button>
            ))}
          </div>
          <p className="muted" style={{marginTop:14, fontSize:13}}>You can also tap the sun/moon button in the top bar anytime.</p>
        </GlassCard>

        <GlassCard title="Account" subtitle="Quick edit" className="span-6">
          <div className="form-stack">
            <label className="field"><span>Name</span>
              <input className="input-glass" value={p.name} onChange={e=>onUpdateProfile({name:e.target.value})} />
            </label>
            <label className="field"><span>Main focus</span>
              <input className="input-glass" value={p.focus} onChange={e=>onUpdateProfile({focus:e.target.value})} />
            </label>
            <label className="field"><span>Currency</span>
              <div className="chip-wrap">
                {(["INR","USD"] as const).map(c => (
                  <button key={c} className={`chip chip-btn ${p.currency===c?"active":""}`} onClick={()=>{haptic(6); onUpdateProfile({currency:c});}}>{c==="INR"?"₹ INR (Rupees)":"$ USD"}</button>
                ))}
              </div>
            </label>
          </div>
          <button className="pill ghost" onClick={()=>{haptic(6); onNavigate("profile");}}>Open full profile</button>
        </GlassCard>

        <GlassCard title="About" subtitle="App information" className="span-12">
          <div className="setting-row"><span>App</span><span className="mono">AkiToolkit</span></div>
          <div className="setting-row"><span>Version</span><span className="mono">v{APP_VERSION}</span></div>
          <div className="setting-row"><span>Haptics</span><span className="mono">On (device supported)</span></div>
          <div className="setting-row"><span>Data</span><span className="mono">Saved on this device</span></div>
        </GlassCard>
      </div>
    </div>
  );
}
