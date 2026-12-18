import { GlassCard } from "../ui/GlassCard";
export function NotesPage() {
  return (
    <div className="page-stack">
      <div className="page-header"><div><h1 className="page-title">Notes & Knowledge Hub</h1><p className="page-sub">Rich notes, quick capture, and wiki-style links.</p></div><button className="pill primary">New Note</button></div>
      <div className="grid-cards">
        <GlassCard title="Pinned Notes" subtitle="Scaffold" className="span-4">
          <ul className="list-clean">
            <li className="list-row"><span>AuraGlass Ideas</span><span className="badge">Pinned</span></li>
            <li className="list-row"><span>Meeting Notes</span><span className="badge">Notebook</span></li>
          </ul>
        </GlassCard>
        <GlassCard title="Editor (Placeholder)" subtitle="Block editor will mount here" className="span-8">
          <div className="editor-placeholder">
            <h2 style={{marginTop:0}}>AuraGlass Ideas</h2>
            <p className="muted">Build a calm liquid-glass workspace. Link to <span className="wiki-link">[[Budget Planner]]</span>.</p>
            <p className="muted">• Rich blocks • Checklists • Tables • Version history • Export</p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
