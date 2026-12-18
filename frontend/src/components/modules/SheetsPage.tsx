import { useMemo, useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, type AppState } from "../../lib/store";

export function SheetsPage({ state, onAddRow, onDeleteRow }: { state: AppState; onAddRow:(category:string,planned:number,actual:number)=>void; onDeleteRow:(id:string)=>void; }) {
  const currency = state.profile?.currency ?? "INR";
  const [category, setCategory] = useState("");
  const [planned, setPlanned] = useState("");
  const [actual, setActual] = useState("");
  const rows = state.sheetRows;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim()) return;
    onAddRow(category.trim(), Number(planned)||0, Number(actual)||0);
    haptic(10); setCategory(""); setPlanned(""); setActual("");
  };
  const totals = useMemo(() => ({
    planned: rows.reduce((a,b)=>a+b.planned,0),
    actual: rows.reduce((a,b)=>a+b.actual,0),
  }), [rows]);

  return (
    <div className="page-stack">
      <div className="page-header"><div><h1 className="page-title">Budget Sheet</h1><p className="page-sub">Simple budget table saved on this device.</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Add row" subtitle="Category + amounts" className="span-4">
          <form onSubmit={add} className="form-stack">
            <input className="input-glass" placeholder="Category (e.g. Food)" value={category} onChange={e=>setCategory(e.target.value)} />
            <input className="input-glass" placeholder="Planned" type="number" min="0" value={planned} onChange={e=>setPlanned(e.target.value)} />
            <input className="input-glass" placeholder="Actual" type="number" min="0" value={actual} onChange={e=>setActual(e.target.value)} />
            <button className="pill primary" type="submit">Add row</button>
          </form>
        </GlassCard>
        <GlassCard title="Monthly Budget" subtitle="Your table" className="span-8">
          <div className="sheet-grid">
            <div className="sheet-head">Category</div><div className="sheet-head">Planned</div><div className="sheet-head">Actual</div><div className="sheet-head">Diff</div>
            {rows.length === 0 ? (
              <div className="sheet-cell muted" style={{gridColumn:"1 / -1"}}>No rows yet. Add your first budget row.</div>
            ) : rows.map(r => (
              <div className="sheet-row-contents" key={r.id}>
                <div className="sheet-cell">{r.category} <button className="link-btn" onClick={()=>{haptic(6); onDeleteRow(r.id);}}>remove</button></div>
                <div className="sheet-cell mono">{fmtMoney(r.planned, currency)}</div>
                <div className="sheet-cell mono">{fmtMoney(r.actual, currency)}</div>
                <div className="sheet-cell mono" style={{color: (r.planned-r.actual)>=0 ? "var(--success)":"var(--danger)"}}>{fmtMoney(r.planned-r.actual, currency)}</div>
              </div>
            ))}
          </div>
          <div className="totals-row">
            <span>Total planned: <strong className="mono">{fmtMoney(totals.planned, currency)}</strong></span>
            <span>Total actual: <strong className="mono">{fmtMoney(totals.actual, currency)}</strong></span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
