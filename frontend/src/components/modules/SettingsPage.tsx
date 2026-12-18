import { GlassCard } from "../ui/GlassCard";

export function SettingsPage({ theme, onThemeChange }: { theme: string; onThemeChange: (t: any) => void }) {
  return (
    <div className="page-stack">
      <div className="page-header"><div><h1 className="page-title">Customization</h1><p className="page-sub">Theme, glass, layout, and AI controls (scaffold).</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Theme Preset" subtitle="Live preview" className="span-6">
          <div className="chip-wrap">
            {[
              ["frosted-light","Frosted Light"],
              ["translucent-dark","Translucent Dark"],
              ["amoled-glass","AMOLED Glass"],
              ["coloros-pastel","ColorOS Pastel"]
            ].map(([value,label]) => (
              <button key={value} className={`chip chip-btn ${theme===value?"active":""}`} onClick={() => onThemeChange(value)}>{label}</button>
            ))}
          </div>
        </GlassCard>
        <GlassCard title="Glass & Layout Controls" subtitle="Persisted via /api/customization (planned)" className="span-6">
          <div className="setting-row"><span>Blur intensity</span><span className="mono">24px</span></div>
          <div className="setting-row"><span>Card opacity</span><span className="mono">72%</span></div>
          <div className="setting-row"><span>Curvature</span><span className="mono">Extra Curvy</span></div>
          <div className="setting-row"><span>Density</span><span className="mono">Balanced</span></div>
        </GlassCard>
      </div>
    </div>
  );
}
