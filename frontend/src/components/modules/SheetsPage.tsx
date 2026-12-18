import { GlassCard } from "../ui/GlassCard";
export function SheetsPage() {
  return (
    <div className="page-stack">
      <div className="page-header"><div><h1 className="page-title">Hybrid Sheets</h1><p className="page-sub">Spreadsheet engine + Notion-style database views.</p></div><button className="pill primary">New Sheet</button></div>
      <GlassCard title="Monthly Budget" subtitle="Table view (scaffold)" className="span-12" action={<div className="chip-wrap" style={{margin:0}}>{["Table","Kanban","Gallery","Calendar"].map(v=><span key={v} className="chip">{v}</span>)}</div>}>
        <div className="sheet-grid">
          <div className="sheet-head">Category</div><div className="sheet-head">Planned</div><div className="sheet-head">Actual</div><div className="sheet-head">Diff (Formula)</div>
          <div className="sheet-cell">Food</div><div className="sheet-cell mono">$300.00</div><div className="sheet-cell mono">$240.00</div><div className="sheet-cell mono">=B2-C2</div>
          <div className="sheet-cell">Transport</div><div className="sheet-cell mono">$120.00</div><div className="sheet-cell mono">$60.00</div><div className="sheet-cell mono">=B3-C3</div>
        </div>
        <p className="muted" style={{marginTop:12}}>Formula parser/evaluator is scaffolded in contracts; runtime evaluation will be implemented with a safe AST evaluator (no eval).</p>
      </GlassCard>
    </div>
  );
}
