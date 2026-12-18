import { useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import type { AppState } from "../../lib/store";
import { haptic } from "../../lib/store";

export function NotesPage({ state, onAdd, onDelete, onTogglePin, onUpdate }: { state: AppState; onAdd:(title:string, body:string, tag:"All"|"Specs"|"To-Do")=>void; onDelete:(id:string)=>void; onTogglePin:(id:string)=>void; onUpdate:(id:string, patch:Partial<{title:string;body:string;tag:"All"|"Specs"|"To-Do"}>)=>void; }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState<"All"|"Specs"|"To-Do">("All");
  const [filter, setFilter] = useState<"All"|"Pinned"|"Specs"|"To-Do">("All");
  const [editing, setEditing] = useState<string | null>(null);
  const notes = [...state.notes]
    .filter(n => filter==="All" ? true : filter==="Pinned" ? n.pinned : n.tag===filter)
    .sort((a,b)=> (b.pinned===a.pinned? b.updatedAt.localeCompare(a.updatedAt) : (b.pinned?1:-1)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    onAdd(title.trim() || "Untitled note", body.trim(), tag);
    haptic(10); setTitle(""); setBody(""); setTag("All");
  };

  return (
    <div className="page-stack">
      <div className="page-header"><div><p className="eyebrow">Notes & Specs</p><h1 className="page-title">Notes & Milestones</h1><p className="page-sub">Capture specs, ideas, and milestones. Saved on this device.</p></div></div>
      <div className="filter-row">
        {(["All","Pinned","Specs","To-Do"] as const).map((f)=>(<button key={f} className={`chip chip-btn ${filter===f?"active":""}`} onClick={()=>{haptic(5); setFilter(f);}}>{f}</button>))}
      </div>
      <div className="grid-cards">
        <GlassCard title="New note" subtitle="Write something" className="span-5">
          <form onSubmit={submit} className="form-stack">
            <input className="input-glass" placeholder="Note title" value={title} onChange={e=>setTitle(e.target.value)} />
            <textarea className="input-glass textarea" placeholder="Write your note..." value={body} onChange={e=>setBody(e.target.value)} />
            <div className="chip-wrap">{(["All","Specs","To-Do"] as const).map(t => <button type="button" key={t} className={`chip chip-btn ${tag===t?"active":""}`} onClick={()=>{haptic(4); setTag(t);}}>{t}</button>)}</div>
            <button className="pill primary pressable" type="submit">Save note</button>
          </form>
        </GlassCard>
        <GlassCard title="Your notes" subtitle={notes.length ? `${notes.length} notes` : "No notes yet"} className="span-7">
          {notes.length === 0 ? <p className="muted">No notes in this view.</p> : (
            <ul className="list-clean">
              {notes.map(n => (
                <li key={n.id} className="list-row" style={{alignItems:"flex-start"}}>
                  <div style={{minWidth:0, flex:1}}>
                    {editing===n.id ? (
                      <div className="form-stack">
                        <input className="input-glass" value={n.title} onChange={e=>onUpdate(n.id,{title:e.target.value})} />
                        <textarea className="input-glass textarea" style={{minHeight:100}} value={n.body} onChange={e=>onUpdate(n.id,{body:e.target.value})} />
                      </div>
                    ) : (
                      <>
                        <div style={{fontWeight:600}}>{n.pinned ? "📌 " : ""}{n.title} <span className="badge" style={{marginLeft:8}}>{n.tag}</span></div>
                        <div className="muted" style={{fontSize:13, marginTop:6, whiteSpace:"pre-wrap"}}>{n.body || "Empty note"}</div>
                      </>
                    )}
                  </div>
                  <div style={{display:"flex", gap:8, flexShrink:0, flexWrap:"wrap", justifyContent:"flex-end"}}>
                    <button className="pill ghost small" onClick={()=>{haptic(4); setEditing(editing===n.id?null:n.id);}}>{editing===n.id?"Done":"Edit"}</button>
                    <button className="pill ghost small" onClick={()=>{haptic(6); onTogglePin(n.id);}}>{n.pinned?"Unpin":"Pin"}</button>
                    <button className="pill ghost small" onClick={()=>{haptic(8); onDelete(n.id);}}>Delete</button>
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
