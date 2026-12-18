import { useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import type { AppState } from "../../lib/store";
import { haptic } from "../../lib/store";

export function NotesPage({ state, onAdd, onDelete, onTogglePin, onUpdate }: { state: AppState; onAdd:(title:string, body:string, tag:"All"|"Specs"|"To-Do")=>void; onDelete:(id:string)=>void; onTogglePin:(id:string)=>void; onUpdate:(id:string, patch:Partial<{title:string;body:string;tag:"All"|"Specs"|"To-Do"}>)=>void; }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState<"All"|"Specs"|"To-Do">("All");
  const [filter, setFilter] = useState<"All"|"Pinned"|"Specs"|"To-Do">("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const notes = [...state.notes]
    .filter(n => filter==="All" ? true : filter==="Pinned" ? n.pinned : n.tag===filter)
    .sort((a,b)=> (b.pinned===a.pinned? b.updatedAt.localeCompare(a.updatedAt) : (b.pinned?1:-1)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    onAdd(title.trim() || "Untitled note", body.trim(), tag);
    haptic(10); setTitle(""); setBody(""); setTag("All");
  };

  const startEdit = (id: string, t: string, b: string) => {
    haptic(4);
    setEditingId(id);
    setDraftTitle(t);
    setDraftBody(b);
  };

  const saveEdit = () => {
    if (!editingId) return;
    onUpdate(editingId, { title: draftTitle.trim() || "Untitled note", body: draftBody });
    haptic(8);
    setEditingId(null);
  };

  return (
    <div className="page-stack notes-page">
      <div className="page-header"><div><p className="eyebrow">Notes</p><h1 className="page-title">Notes</h1><p className="page-sub">Simple notes, saved on this device.</p></div></div>
      <div className="filter-row">
        {(["All","Pinned","Specs","To-Do"] as const).map((f)=>(<button key={f} className={`chip chip-btn ${filter===f?"active":""}`} onClick={()=>{haptic(5); setFilter(f);}}>{f}</button>))}
      </div>
      <div className="grid-cards">
        <GlassCard title="New note" subtitle="Write something" className="span-12">
          <form onSubmit={submit} className="form-stack">
            <input className="input-glass" placeholder="Note title" value={title} onChange={e=>setTitle(e.target.value)} />
            <textarea className="input-glass textarea" placeholder="Write your note..." value={body} onChange={e=>setBody(e.target.value)} />
            <div className="chip-wrap">{(["All","Specs","To-Do"] as const).map(t => <button type="button" key={t} className={`chip chip-btn ${tag===t?"active":""}`} onClick={()=>{haptic(4); setTag(t);}}>{t}</button>)}</div>
            <button className="pill primary pressable" type="submit">Save note</button>
          </form>
        </GlassCard>

        <GlassCard title="Your notes" subtitle={notes.length ? `${notes.length} notes` : "No notes yet"} className="span-12">
          {notes.length === 0 ? <p className="muted">No notes in this view.</p> : (
            <ul className="list-clean">
              {notes.map(n => (
                <li key={n.id} className="list-row note-row">
                  <div className="note-main">
                    {editingId===n.id ? (
                      <div className="form-stack">
                        <input className="input-glass" value={draftTitle} onChange={e=>setDraftTitle(e.target.value)} />
                        <textarea className="input-glass textarea" value={draftBody} onChange={e=>setDraftBody(e.target.value)} />
                      </div>
                    ) : (
                      <>
                        <div className="note-title">{n.pinned ? "📌 " : ""}{n.title} <span className="badge">{n.tag}</span></div>
                        <div className="note-body">{n.body || "Empty note"}</div>
                      </>
                    )}
                  </div>
                  <div className="note-actions">
                    {editingId===n.id ? (
                      <>
                        <button className="pill ghost small" onClick={saveEdit}>Done</button>
                        <button className="pill ghost small" onClick={()=>{haptic(4); setEditingId(null);}}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button className="pill ghost small" onClick={()=>startEdit(n.id, n.title, n.body)}>Edit</button>
                        <button className="pill ghost small" onClick={()=>{haptic(6); onTogglePin(n.id);}}>{n.pinned?"Unpin":"Pin"}</button>
                        <button className="pill ghost small" onClick={()=>{haptic(8); onDelete(n.id);}}>Delete</button>
                      </>
                    )}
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
