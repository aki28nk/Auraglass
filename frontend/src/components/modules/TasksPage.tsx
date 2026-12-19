import { useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import type { AppState, Task } from "../../lib/store";
import { haptic } from "../../lib/store";
import { t, type TranslationKey } from "../../lib/i18n";

const PRIORITIES: Task["priority"][] = ["Low", "Medium", "High"];
const PRIORITY_KEYS: Record<Task["priority"], TranslationKey> = {
  Low: "common.priority.low",
  Medium: "common.priority.medium",
  High: "common.priority.high",
};

export function TasksPage({ state, onAdd, onToggle, onDelete }: {
  state: AppState;
  onAdd: (title: string, priority: Task["priority"], due: string, tag: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const lang = state.language;
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("Medium");
  const [due, setDue] = useState("");
  const [tag, setTag] = useState("personal");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), priority, due.trim() || "Today", tag.trim() || "general");
    haptic(10);
    setTitle("");
    setDue("");
  };

  const open = state.tasks.filter((task) => !task.done);
  const done = state.tasks.filter((task) => task.done);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "tasks.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "tasks.title")}</h1>
          <p className="page-sub">{t(lang, "tasks.sub")}</p>
        </div>
      </div>
      <div className="grid-cards">
        <GlassCard title={t(lang, "tasks.addTitle")} subtitle={t(lang, "tasks.addSub")} className="span-4">
          <form onSubmit={submit} className="form-stack">
            <input
              className="input-glass"
              placeholder={t(lang, "tasks.titlePh")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="row-2">
              <select
                className="input-glass"
                aria-label={t(lang, "tasks.titlePh")}
                value={priority}
                onChange={(e) => setPriority(e.target.value as Task["priority"])}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{t(lang, PRIORITY_KEYS[p])}</option>
                ))}
              </select>
              <input
                className="input-glass"
                placeholder={t(lang, "tasks.duePh")}
                value={due}
                onChange={(e) => setDue(e.target.value)}
              />
            </div>
            <input
              className="input-glass"
              placeholder={t(lang, "tasks.tagPh")}
              value={tag}
              onChange={(e) => setTag(e.target.value)}
            />
            <button className="pill primary pressable" type="submit">{t(lang, "tasks.addBtn")}</button>
          </form>
        </GlassCard>

        <GlassCard
          title={t(lang, "tasks.listTitle")}
          subtitle={t(lang, "tasks.openCount", { n: open.length })}
          className="span-8"
        >
          {state.tasks.length === 0 ? (
            <p className="muted">{t(lang, "tasks.empty")}</p>
          ) : (
            <ul className="list-clean">
              {state.tasks.map((task) => (
                <li key={task.id} className="list-row task-row">
                  <label className="task-check">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => { haptic(8); onToggle(task.id); }}
                    />
                    <span className={task.done ? "task-done" : ""}>
                      <div>{task.title}</div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                        {task.due} · #{task.tag}
                      </div>
                    </span>
                  </label>
                  <div className="task-side">
                    <span className={`badge ${task.priority === "High" ? "warn" : ""}`}>
                      {t(lang, PRIORITY_KEYS[task.priority])}
                    </span>
                    <button
                      className="pill ghost small"
                      onClick={() => { haptic(8); onDelete(task.id); }}
                    >
                      {t(lang, "common.delete")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {done.length > 0 && (
            <p className="muted" style={{ marginTop: 12 }}>
              {t(lang, "tasks.completed", { n: done.length })}
            </p>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
