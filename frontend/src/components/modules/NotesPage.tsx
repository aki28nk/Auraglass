import { useState } from "react";
import { Plus, X } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";
import { haptic, type AppState, type Note } from "../../lib/store";
import { t } from "../../lib/i18n";

type NoteTag = Note["tag"];

export function NotesPage({
  state, onAdd, onDelete, onTogglePin, onUpdate, onAddTodo, onToggleTodo, onDeleteTodo,
}: {
  state: AppState;
  onAdd: (title: string, body: string, tag: NoteTag) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onUpdate: (id: string, patch: Partial<{ title: string; body: string; tag: NoteTag }>) => void;
  onAddTodo: (noteId: string, text: string) => void;
  onToggleTodo: (noteId: string, todoId: string) => void;
  onDeleteTodo: (noteId: string, todoId: string) => void;
}) {
  const lang = state.language;
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState<NoteTag>("All");
  const [filter, setFilter] = useState<"All" | "Pinned" | "To-Do">("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [todoDrafts, setTodoDrafts] = useState<Record<string, string>>({});

  const notes = [...state.notes]
    .filter((note) => {
      if (filter === "All") return true;
      if (filter === "Pinned") return note.pinned;
      return note.tag === "To-Do" || note.todos.length > 0;
    })
    .sort((a, b) => (b.pinned === a.pinned ? b.updatedAt.localeCompare(a.updatedAt) : (b.pinned ? 1 : -1)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    onAdd(title.trim() || t(lang, "notes.title"), body.trim(), tag);
    haptic(10);
    setTitle("");
    setBody("");
    setTag("All");
  };

  const startEdit = (note: Note) => {
    haptic(4);
    setEditingId(note.id);
    setDraftTitle(note.title);
    setDraftBody(note.body);
  };

  const saveEdit = () => {
    if (!editingId) return;
    onUpdate(editingId, { title: draftTitle.trim() || t(lang, "notes.title"), body: draftBody });
    haptic(8);
    setEditingId(null);
  };

  const addTodo = (noteId: string) => {
    const text = (todoDrafts[noteId] || "").trim();
    if (!text) return;
    onAddTodo(noteId, text);
    setTodoDrafts((prev) => ({ ...prev, [noteId]: "" }));
    haptic(8);
  };

  return (
    <div className="page-stack notes-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "notes.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "notes.title")}</h1>
          <p className="page-sub">{t(lang, "notes.sub")}</p>
        </div>
      </div>

      <div className="filter-row">
        {([
          ["All", "filter.all"],
          ["Pinned", "filter.pinned"],
          ["To-Do", "filter.todo"],
        ] as const).map(([key, labelKey]) => (
          <button
            key={key}
            className={`chip chip-btn ${filter === key ? "active" : ""}`}
            onClick={() => { haptic(5); setFilter(key); }}
          >
            {t(lang, labelKey)}
          </button>
        ))}
      </div>

      <div className="grid-cards">
        <GlassCard title={t(lang, "notes.newTitle")} subtitle={t(lang, "notes.newSub")} className="span-12">
          <form onSubmit={submit} className="form-stack">
            <input
              className="input-glass"
              placeholder={t(lang, "notes.titlePh")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              className="input-glass textarea"
              placeholder={t(lang, "notes.bodyPh")}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="chip-wrap">
              <button
                type="button"
                className={`chip chip-btn ${tag === "All" ? "active" : ""}`}
                onClick={() => { haptic(4); setTag("All"); }}
              >
                {t(lang, "notes.kindNote")}
              </button>
              <button
                type="button"
                className={`chip chip-btn ${tag === "To-Do" ? "active" : ""}`}
                onClick={() => { haptic(4); setTag("To-Do"); }}
              >
                {t(lang, "notes.kindTodo")}
              </button>
            </div>
            <div>
              <button className="pill primary pressable" type="submit">{t(lang, "notes.save")}</button>
            </div>
          </form>
        </GlassCard>

        <GlassCard
          title={t(lang, "notes.listTitle")}
          subtitle={notes.length ? t(lang, "notes.count", { n: notes.length }) : t(lang, "notes.listEmpty")}
          className="span-12"
        >
          {notes.length === 0 ? (
            <p className="muted">{t(lang, "notes.emptyView")}</p>
          ) : (
            <ul className="list-clean">
              {notes.map((note) => {
                const editing = editingId === note.id;
                return (
                  <li key={note.id} className="list-row note-row">
                    <div className="note-main">
                      {editing ? (
                        <div className="form-stack">
                          <input
                            className="input-glass"
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                          />
                          <textarea
                            className="input-glass textarea"
                            value={draftBody}
                            onChange={(e) => setDraftBody(e.target.value)}
                          />
                        </div>
                      ) : (
                        <>
                          <div className="note-title">
                            {note.pinned ? <span aria-hidden="true">📌 </span> : null}
                            {note.title}
                            {note.tag === "To-Do" ? <span className="badge">{t(lang, "notes.todoTag")}</span> : null}
                          </div>
                          {note.body ? (
                            <div className="note-body">{note.body}</div>
                          ) : note.todos.length === 0 ? (
                            <div className="note-body">{t(lang, "common.emptyNote")}</div>
                          ) : null}
                        </>
                      )}

                      <div className="todo-block">
                        {note.todos.length > 0 && (
                          <ul className="todo-items">
                            {note.todos.map((todo) => (
                              <li key={todo.id} className={`todo-item ${todo.done ? "done" : ""}`}>
                                <label className="todo-check">
                                  <input
                                    type="checkbox"
                                    checked={todo.done}
                                    onChange={() => { haptic(8); onToggleTodo(note.id, todo.id); }}
                                  />
                                  <span>{todo.text}</span>
                                </label>
                                <button
                                  type="button"
                                  className="todo-remove"
                                  aria-label={t(lang, "common.remove")}
                                  onClick={() => { haptic(6); onDeleteTodo(note.id, todo.id); }}
                                >
                                  <X size={14} />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        <form
                          className="todo-add"
                          onSubmit={(e) => { e.preventDefault(); addTodo(note.id); }}
                        >
                          <input
                            className="input-glass todo-input"
                            placeholder={t(lang, "notes.todoPh")}
                            aria-label={t(lang, "notes.todoPh")}
                            value={todoDrafts[note.id] || ""}
                            onChange={(e) => setTodoDrafts((prev) => ({ ...prev, [note.id]: e.target.value }))}
                          />
                          <button className="pill ghost small with-icon" type="submit">
                            <Plus size={14} /> {t(lang, "notes.todoAdd")}
                          </button>
                        </form>
                      </div>
                    </div>

                    <div className="note-actions">
                      {editing ? (
                        <>
                          <button className="pill ghost small" onClick={saveEdit}>{t(lang, "common.done")}</button>
                          <button className="pill ghost small" onClick={() => { haptic(4); setEditingId(null); }}>
                            {t(lang, "common.cancel")}
                          </button>
                        </>
                      ) : (
                        <>
                          <button className="pill ghost small" onClick={() => startEdit(note)}>{t(lang, "common.edit")}</button>
                          <button className="pill ghost small" onClick={() => { haptic(6); onTogglePin(note.id); }}>
                            {note.pinned ? t(lang, "common.unpin") : t(lang, "common.pin")}
                          </button>
                          <button className="pill ghost small" onClick={() => { haptic(8); onDelete(note.id); }}>
                            {t(lang, "common.delete")}
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
