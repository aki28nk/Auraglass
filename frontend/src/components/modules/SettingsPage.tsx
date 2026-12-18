import { GlassCard } from "../ui/GlassCard";
import { APP_VERSION, haptic, type AppState } from "../../lib/store";

export function SettingsPage({ state, onThemeChange, onThemeModeChange, onUpdateProfile }: { state: AppState; onThemeChange: (t: AppState["theme"]) => void; onThemeModeChange:(m:AppState["themeMode"])=>void; onUpdateProfile: (p: {name?: string; focus?: string; currency?: "INR"|"USD"}) => void; }) {
  const p = state.profile!;
  return (
    <div className="page-stack">
      <div className="page-header"><div><p className="eyebrow">Preferences</p><h1 className="page-title">Settings</h1><p className="page-sub">Make AkiToolkit yours.</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Appearance" subtitle="Dark / Light / Auto" className="span-6">
          <div className="field">
            <span>Mode</span>
            <div className="chip-wrap">
              {(["light","dark","auto"] as const).map(m => (
                <button key={m} className={`chip chip-btn ${state.themeMode===m?"active":""}`} onClick={()=>{haptic(6); onThemeModeChange(m);}}>{m==="auto"?"Auto (System)":m==="dark"?"Dark":"Light"}</button>
              ))}
            </div>
          </div>
          <div className="field" style={{marginTop:10}}>
            <span>Theme style</span>
            <div className="chip-wrap">
              {[
                ["frosted-light","Frosted Light"],
                ["translucent-dark","Translucent Dark"],
                ["amoled-glass","AMOLED Glass"],
                ["coloros-pastel","ColorOS Pastel"]
              ].map(([value,label]) => (
                <button key={value} className={`chip chip-btn ${state.theme===value?"active":""}`} onClick={() => {haptic(6); onThemeChange(value as AppState["theme"]);}}>{label}</button>
              ))}
            </div>
          </div>
          <p className="muted" style={{marginTop:16}}>Theme and your data are saved on this device.</p>
        </GlassCard>

        <GlassCard title="Account & App" subtitle="Profile quick edit" className="span-6">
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
                  <button key={c} className={`chip chip-btn ${p.currency===c?"active":""}`} onClick={()=>{haptic(6); onUpdateProfile({currency:c});}}>{c==="INR"?"₹ INR (Rupees)":"$ USD"}</button>
                ))}
              </div>
            </label>
          </div>
          <div className="setting-row" style={{marginTop:10}}><span>App</span><span className="mono">AkiToolkit</span></div>
          <div className="setting-row"><span>Version</span><span className="mono">v{APP_VERSION}</span></div>
          <div className="setting-row"><span>Haptics</span><span className="mono">On (device supported)</span></div>
        </GlassCard>
      </div>
    </div>
  );
}
