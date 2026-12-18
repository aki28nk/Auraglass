import { useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import type { AppState, Task } from "../../lib/store";
import { haptic } from "../../lib/store";

export function TasksPage({ state, onAdd, onToggle, onDelete }: { state: AppState; onAdd: (title:string, priority:Task["priority"], due:string, tag:string)=>void; onToggle:(id:string)=>void; onDelete:(id:string)=>void; }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("Medium");
  const [due, setDue] = useState("");
  const [tag, setTag] = useState("personal");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), priority, due || "Today", tag.trim() || "general");
    haptic(10); setTitle(""); setDue("");
  };

  const open = state.tasks.filter(t=>!t.done);
  const done = state.tasks.filter(t=>t.done);

  return (
    <div className="page-stack">
      <div className="page-header"><div><p className="eyebrow">Roadmap actions</p><h1 className="page-title">Tasks & Reminders</h1><p className="page-sub">Capture, schedule, and complete with calm clarity.</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Add a task" subtitle="It saves on this device" className="span-4">
          <form onSubmit={submit} className="form-stack">
            <input className="input-glass" placeholder="Task title" value={title} onChange={e=>setTitle(e.target.value)} />
            <div className="row-2">
              <select className="input-glass" value={priority} onChange={e=>setPriority(e.target.value as Task["priority"])}>
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
              <input className="input-glass" placeholder="Due (e.g. Today 6pm)" value={due} onChange={e=>setDue(e.target.value)} />
            </div>
            <input className="input-glass" placeholder="Tag (e.g. study)" value={tag} onChange={e=>setTag(e.target.value)} />
            <button className="pill primary pressable" type="submit">Add task</button>
          </form>
        </GlassCard>

        <GlassCard title="Your tasks" subtitle={`${open.length} open`} className="span-8">
          {state.tasks.length === 0 ? <p className="muted">No tasks yet. Your list is clean.</p> : (
            <ul className="list-clean">
              {state.tasks.map(t => (
                <li key={t.id} className="list-row task-row">
                  <label className="task-check">
                    <input type="checkbox" checked={t.done} onChange={()=>{haptic(8); onToggle(t.id);}} />
                    <span className={t.done ? "task-done" : ""}>
                      <div>{t.title}</div>
                      <div className="muted" style={{fontSize:12, marginTop:4}}>{t.due} · #{t.tag}</div>
                    </span>
                  </label>
                  <div style={{display:"flex", gap:8, alignItems:"center"}}>
                    <span className={`badge ${t.priority==="High"?"warn":""}`}>{t.priority}</span>
                    <button className="pill ghost small" onClick={()=>{haptic(8); onDelete(t.id);}}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {done.length>0 && <p className="muted" style={{marginTop:12}}>{done.length} completed — nice work.</p>}
        </GlassCard>
      </div>
    </div>
  );
}
