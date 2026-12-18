import { useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import type { AppState } from "../../lib/store";

export function NotesPage({ state, onAdd, onDelete, onTogglePin }: { state: AppState; onAdd:(title:string, body:string)=>void; onDelete:(id:string)=>void; onTogglePin:(id:string)=>void; }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const notes = [...state.notes].sort((a,b)=> (b.pinned===a.pinned? b.updatedAt.localeCompare(a.updatedAt) : (b.pinned?1:-1)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    onAdd(title.trim() || "Untitled note", body.trim());
    setTitle(""); setBody("");
  };

  return (
    <div className="page-stack">
      <div className="page-header"><div><p className="eyebrow">Notes & Specs</p><h1 className="page-title">Notes & Milestones</h1><p className="page-sub">Capture specs, ideas, and milestones. Saved on this device.</p></div></div>
      <div className="filter-row">
        {["All","Pinned","Specs","To-Do"].map((f,i)=>(<span key={f} className={`chip ${i===0?"active":""}`}>{f}</span>))}
      </div>
      <div className="grid-cards">
        <GlassCard title="New note" subtitle="Write something" className="span-5">
          <form onSubmit={submit} className="form-stack">
            <input className="input-glass" placeholder="Note title" value={title} onChange={e=>setTitle(e.target.value)} />
            <textarea className="input-glass textarea" placeholder="Write your note..." value={body} onChange={e=>setBody(e.target.value)} />
            <button className="pill primary" type="submit">Save note</button>
          </form>
        </GlassCard>
        <GlassCard title="Your notes" subtitle={notes.length ? `${notes.length} notes` : "No notes yet"} className="span-7">
          {notes.length === 0 ? <p className="muted">No notes yet. Your first note will appear here.</p> : (
            <ul className="list-clean">
              {notes.map(n => (
                <li key={n.id} className="list-row" style={{alignItems:"flex-start"}}>
                  <div style={{minWidth:0}}>
                    <div style={{fontWeight:600}}>{n.pinned ? "📌 " : ""}{n.title}</div>
                    <div className="muted" style={{fontSize:13, marginTop:6, whiteSpace:"pre-wrap"}}>{n.body || "Empty note"}</div>
                  </div>
                  <div style={{display:"flex", gap:8, flexShrink:0}}>
                    <button className="pill ghost small" onClick={()=>onTogglePin(n.id)}>{n.pinned?"Unpin":"Pin"}</button>
                    <button className="pill ghost small" onClick={()=>onDelete(n.id)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
