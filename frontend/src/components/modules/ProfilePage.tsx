import { GlassCard } from "../ui/GlassCard";
import { APP_VERSION, fmtMoney, haptic, type AppState, type NavKey } from "../../lib/store";

export function ProfilePage({ state, onUpdateProfile, onNavigate }: { state: AppState; onUpdateProfile:(p:any)=>void; onNavigate:(k:NavKey)=>void }) {
  const p = state.profile!;
  const currency = p.currency;
  const done = state.tasks.filter(t=>t.done).length;
  const income = state.txs.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
  const expense = state.txs.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);
  return (
    <div className="page-stack">
      <div className="page-header">
        <div><p className="eyebrow">Your profile</p><h1 className="page-title">Profile</h1><p className="page-sub">Personalize your AkiToolkit space.</p></div>
      </div>
      <div className="grid-cards">
        <GlassCard className="span-4 profile-hero" title=" " subtitle=" ">
          <div className="profile-avatar">{p.name.slice(0,1).toUpperCase()}</div>
          <h2 style={{margin:"14px 0 4px", textAlign:"center"}}>{p.name}</h2>
          <p className="muted" style={{textAlign:"center", margin:0}}>{p.role || "Creator"}</p>
          <p className="muted" style={{textAlign:"center", marginTop:10, fontSize:13}}>{p.bio || "Add a bio in settings below."}</p>
          <div className="profile-stats">
            <div><strong className="mono">{state.tasks.length}</strong><span>Tasks</span></div>
            <div><strong className="mono">{done}</strong><span>Done</span></div>
            <div><strong className="mono">{state.notes.length}</strong><span>Notes</span></div>
          </div>
        </GlassCard>
        <GlassCard title="Edit profile" subtitle="Saved automatically" className="span-8">
          <div className="form-stack">
            <label className="field"><span>Name</span><input className="input-glass" value={p.name} onChange={e=>onUpdateProfile({name:e.target.value})} /></label>
            <div className="row-2">
              <label className="field"><span>Role</span><input className="input-glass" placeholder="e.g. Student / Developer" value={p.role} onChange={e=>onUpdateProfile({role:e.target.value})} /></label>
              <label className="field"><span>Focus</span><input className="input-glass" value={p.focus} onChange={e=>onUpdateProfile({focus:e.target.value})} /></label>
            </div>
            <label className="field"><span>Bio</span><textarea className="input-glass textarea" style={{minHeight:100}} placeholder="A little about you..." value={p.bio} onChange={e=>onUpdateProfile({bio:e.target.value})} /></label>
            <label className="field"><span>Currency</span>
              <div className="chip-wrap">
                {(["INR","USD"] as const).map(c => (
                  <button key={c} className={`chip chip-btn ${p.currency===c?"active":""}`} onClick={()=>{haptic(6); onUpdateProfile({currency:c});}}>{c==="INR"?"₹ INR (Rupees)":"$ USD"}</button>
                ))}
              </div>
            </label>
          </div>
        </GlassCard>
        <GlassCard title="Snapshot" subtitle="Your real progress" className="span-12">
          <div className="mini-stats">
            <button className="mini-stat pressable" onClick={()=>{haptic(5); onNavigate("finance");}}><div className="kpi-label">Balance</div><div className="metric-value mono" style={{fontSize:22}}>{fmtMoney(income-expense,currency)}</div></button>
            <button className="mini-stat pressable" onClick={()=>{haptic(5); onNavigate("tasks");}}><div className="kpi-label">Open tasks</div><div className="metric-value mono" style={{fontSize:22}}>{state.tasks.filter(t=>!t.done).length}</div></button>
            <button className="mini-stat pressable" onClick={()=>{haptic(5); onNavigate("settings");}}><div className="kpi-label">App version</div><div className="metric-value mono" style={{fontSize:22}}>v{APP_VERSION}</div></button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
