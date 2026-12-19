import { useEffect, useRef, useState } from "react";
import { Brain, Send, Sparkles, X } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, todayISO, type AppState, type Task, type Tx } from "../../lib/store";
import { t, type TranslationKey } from "../../lib/i18n";

type NewTx = Omit<Tx, "id" | "date"> & { date?: string };
type NoteTag = "All" | "Specs" | "To-Do";

type AiApi = {
  onAddTask: (title: string, priority: Task["priority"], due: string, tag: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddNote: (title: string, body: string, tag: NoteTag) => void;
  onDeleteNote: (id: string) => void;
  onAddTodo: (text: string, noteTitle?: string) => void;
  onRemoveTodo: (query: string) => void;
  onAddTx: (tx: NewTx) => void;
  onDeleteTx: (id: string) => void;
  onAddMemory: (text: string) => void;
  onDeleteMemory: (id: string) => void;
  onSetTimer: (s: number) => void;
  onStartTimer: () => void;
};

const CHIPS: Array<{ label: TranslationKey; command: string }> = [
  { label: "ai.chipProgress", command: "summarize my progress" },
  { label: "ai.chipAddTask", command: "add task revise DSA tomorrow" },
  { label: "ai.chipExpense", command: "spent 250 on food" },
  { label: "ai.chipTodo", command: "add todo buy milk" },
  { label: "ai.chipRemember", command: "remember I prefer morning study" },
  { label: "ai.chipList", command: "list tasks" },
];

const norm = (s: string) => s.toLowerCase().replace(/[“”"'?!.,:;]/g, " ").replace(/\s+/g, " ").trim();
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

function matches(text: string, query: string) {
  const a = norm(text);
  const q = norm(query);
  if (!q) return false;
  if (a.includes(q) || q.includes(a)) return true;
  return q.split(" ").some((word) => word.length > 2 && a.includes(word));
}

export function AiPage({
  state, onAddChat, onClear, onAddTask, onToggleTask, onDeleteTask, onAddNote, onDeleteNote,
  onAddTodo, onRemoveTodo, onAddTx, onDeleteTx, onAddMemory, onDeleteMemory, onSetTimer, onStartTimer,
}: {
  state: AppState;
  onAddChat: (role: "user" | "assistant", text: string) => void;
  onClear: () => void;
  onAddTask: AiApi["onAddTask"];
  onToggleTask: AiApi["onToggleTask"];
  onDeleteTask: AiApi["onDeleteTask"];
  onAddNote: AiApi["onAddNote"];
  onDeleteNote: AiApi["onDeleteNote"];
  onAddTodo: AiApi["onAddTodo"];
  onRemoveTodo: AiApi["onRemoveTodo"];
  onAddTx: AiApi["onAddTx"];
  onDeleteTx: AiApi["onDeleteTx"];
  onAddMemory: AiApi["onAddMemory"];
  onDeleteMemory: AiApi["onDeleteMemory"];
  onSetTimer: AiApi["onSetTimer"];
  onStartTimer: AiApi["onStartTimer"];
}) {
  const lang = state.language;
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const currency = state.profile?.currency ?? "INR";

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [state.chats.length, lang]);

  const send = (text?: string) => {
    const raw = (text ?? input).trim();
    if (!raw) return;
    haptic(8);
    const api: AiApi = {
      onAddTask, onToggleTask, onDeleteTask, onAddNote, onDeleteNote, onAddTodo, onRemoveTodo,
      onAddTx, onDeleteTx, onAddMemory, onDeleteMemory, onSetTimer, onStartTimer,
    };
    const reply = handleCommand(raw, state, api, currency, lang);
    onAddChat("user", raw);
    onAddChat("assistant", reply);
    setInput("");
  };

  const messages = [
    { id: "greeting", role: "assistant" as const, text: t(lang, "ai.greeting"), at: "" },
    ...state.chats,
  ];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "ai.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "ai.title")}</h1>
          <p className="page-sub">{t(lang, "ai.sub")}</p>
        </div>
        <button className="pill ghost" onClick={() => { haptic(6); onClear(); }}>
          {t(lang, "ai.clear")}
        </button>
      </div>
      <div className="grid-cards">
        <GlassCard
          title={t(lang, "ai.chatTitle")}
          subtitle={t(lang, "ai.chatSub")}
          className="span-8"
          action={<span className="badge ai-ready"><Sparkles size={11} /> {t(lang, "ai.ready")}</span>}
        >
          <div className="chat-box">
            {messages.map((m) => (
              <div key={m.id} className={`chat-bubble ${m.role}`}>
                {m.text.split("\n").map((line, i) => (
                  <p key={i} style={{ margin: i ? "6px 0 0" : "0" }}>{line}</p>
                ))}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="chip-wrap ai-prompts">
            {CHIPS.map((chip) => (
              <button key={chip.command} className="chip chip-btn" onClick={() => send(chip.command)}>
                {t(lang, chip.label)}
              </button>
            ))}
          </div>
          <form className="chat-input-row" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input
              className="input-glass"
              placeholder={t(lang, "ai.placeholder")}
              aria-label={t(lang, "ai.chatTitle")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="pill primary pressable with-icon" type="submit">
              <Send size={15} /> {t(lang, "ai.send")}
            </button>
          </form>
        </GlassCard>

        <GlassCard
          title={t(lang, "ai.memoryTitle")}
          subtitle={t(lang, "ai.memorySub")}
          className="span-4"
          action={<span className="badge"><Brain size={11} /> {state.memories.length}</span>}
        >
          {state.memories.length === 0 ? (
            <p className="muted">{t(lang, "ai.memoryEmpty")}</p>
          ) : (
            <ul className="list-clean memory-list">
              {state.memories.map((memory) => (
                <li key={memory.id} className="list-row memory-row">
                  <span className="memory-text">{memory.text}</span>
                  <button
                    className="pill ghost small with-icon"
                    aria-label={t(lang, "ai.forget")}
                    onClick={() => { haptic(6); onDeleteMemory(memory.id); }}
                  >
                    <X size={13} /> {t(lang, "ai.forget")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

export function handleCommand(rawInput: string, state: AppState, api: AiApi, currency: "INR" | "USD", lang: AppState["language"]): string {
  const clean = rawInput.trim().replace(/[.!?]+$/g, "");
  const lower = clean.toLowerCase();
  const reply = (key: TranslationKey, vars?: Record<string, string | number>) => t(lang, key, vars);
  const name = state.profile?.name || "there";

  // Greeting
  if (/^(hi|hello|hey|hai|vanakkam)(\s+\w+){0,2}$/i.test(clean)) {
    return reply("ai.r.hi", { name });
  }
  // Help
  if (/^(help|commands|udhavi)(\s+pannu)?$/i.test(clean)) {
    return reply("ai.r.help");
  }

  // ---- Add task ----
  const addTask =
    clean.match(/^(?:add|create|new|make|seru|sethu|podhu)\s+(?:a\s+|new\s+|oru\s+)?(?:task|vela|velai)\s*[:\-]?\s*(.+)$/i) ||
    clean.match(/^(?:task|vela|velai)\s+(?:add|seru|sethu|podhu)\s*[:\-]?\s*(.+)$/i) ||
    clean.match(/^(?:add|create|new)\s+(.+?)\s+(?:as\s+)?(?:a\s+)?task$/i);
  if (addTask) {
    const due = /\b(tomorrow|naalai|naalaiku)\b/i.test(clean) ? "Tomorrow" : "Today";
    const title = addTask[1]
      .replace(/\b(today|tomorrow|naalai|naalaiku|innu|indru)\b/gi, "")
      .replace(/\s+/g, " ")
      .replace(/^[,\-:\s]+|[,\-:\s]+$/g, "")
      .trim() || "New task";
    const priority: Task["priority"] = /\b(urgent|high|important|mukkiyam)\b/i.test(clean) ? "High" : "Medium";
    api.onAddTask(title, priority, due, "ai");
    return reply("ai.r.addedTask", { title, due });
  }

  // ---- Add note ----
  const addNote =
    clean.match(/^(?:add|create|make|new|save|seru)\s+(?:a\s+|new\s+|oru\s+)?(?:note|kurippu)\s*[:\-]?\s*(.+)$/i) ||
    clean.match(/^(?:note|kurippu)\s+(?:add|create|seru|save)\s*[:\-]?\s*(.+)$/i);
  if (addNote) {
    const content = addNote[1].trim();
    const title = content.length > 42 ? `${content.slice(0, 42).trim()}…` : content;
    api.onAddNote(title, content, "All");
    return reply("ai.r.addedNote", { title });
  }

  // ---- Add to-do ----
  const addTodo =
    clean.match(/^(?:add|create|new|seru|sethu|podhu)\s+(?:a\s+|new\s+|oru\s+)?(?:to-?do)\s*[:\-]?\s*(.+)$/i) ||
    clean.match(/^(?:to-?do)\s+(?:add|seru|sethu|podhu)\s*[:\-]?\s*(.+)$/i);
  if (addTodo) {
    const text = addTodo[1].trim();
    api.onAddTodo(text);
    return reply("ai.r.addedTodo", { text });
  }

  // ---- Remove task ----
  const delTask =
    clean.match(/^(?:remove|delete|neeku|cancel)\s+(?:the\s+|a\s+)?(?:task|vela|velai)\s*[:\-]?\s*(.+)$/i) ||
    clean.match(/^(?:remove|delete|cancel)\s+(.+?)\s+(?:task|vela|velai)$/i) ||
    clean.match(/^(?:task|vela|velai)\s+(.+?)\s+(?:remove|delete|neeku)$/i);
  if (delTask) {
    const query = delTask[1].trim();
    const found = state.tasks.find((task) => matches(task.title, query));
    if (!found) return reply("ai.r.taskNotFound", { query });
    api.onDeleteTask(found.id);
    return reply("ai.r.removedTask", { title: found.title });
  }

  // ---- Complete task ----
  const doneTask = clean.match(/^(?:complete|finish|done|mudichu|mudikku|mudikkavum)\s+(?:the\s+|a\s+)?(?:task|vela|velai)?\s*[:\-]?\s*(.+)$/i);
  if (doneTask) {
    const query = doneTask[1].trim();
    const found = state.tasks.find((task) => matches(task.title, query));
    if (found) {
      if (!found.done) api.onToggleTask(found.id);
      return reply("ai.r.taskDone", { title: found.title });
    }
    if (/\b(task|vela|velai)\b/i.test(clean)) return reply("ai.r.taskNotFound", { query });
  }

  // ---- Remove note ----
  const delNote =
    clean.match(/^(?:remove|delete|neeku)\s+(?:the\s+|a\s+)?(?:note|kurippu)\s*[:\-]?\s*(.+)$/i) ||
    clean.match(/^(?:note|kurippu)\s+(.+?)\s+(?:remove|delete|neeku)$/i);
  if (delNote) {
    const query = delNote[1].trim();
    const found = state.notes.find((note) => matches(note.title, query) || (note.body && matches(note.body, query)));
    if (!found) return reply("ai.r.noteNotFound", { query });
    api.onDeleteNote(found.id);
    return reply("ai.r.removedNote", { title: found.title });
  }

  // ---- Remove to-do ----
  const delTodo =
    clean.match(/^(?:remove|delete|neeku)\s+(?:the\s+|a\s+)?(?:to-?do)\s*[:\-]?\s*(.+)$/i) ||
    clean.match(/^(?:remove|delete)\s+(.+?)\s+(?:to-?do)$/i) ||
    clean.match(/^(?:to-?do)\s+(.+?)\s+(?:remove|delete|neeku)$/i);
  if (delTodo) {
    const query = delTodo[1].trim();
    const allTodos = state.notes.flatMap((note) => note.todos);
    const found = allTodos.find((todo) => matches(todo.text, query));
    if (!found) return reply("ai.r.todoNotFound", { query });
    api.onRemoveTodo(found.text);
    return reply("ai.r.removedTodo", { text: found.text });
  }

  // ---- Remove transaction ----
  const delTx =
    clean.match(/^(?:remove|delete|neeku)\s+(?:the\s+|last\s+|a\s+)?(?:expense|income|transaction)\s*[:\-]?\s*(.+)$/i) ||
    clean.match(/^(?:remove|delete|neeku)\s+(?:the\s+|last\s+|a\s+)?(?:expense|income|transaction)$/i);
  if (delTx) {
    const query = delTx[1] ? delTx[1].trim() : "";
    const found = query
      ? state.txs.find((tx) => matches(tx.title, query) || matches(tx.category, query) || String(tx.amount) === query)
      : state.txs[0];
    if (!found) return reply("ai.r.txNotFound", { query });
    api.onDeleteTx(found.id);
    return reply("ai.r.removedTx", { title: found.title });
  }

  // ---- Remember ----
  const remember = clean.match(/^(?:remember|note\s+down|keep\s+in\s+mind|nyabagam\s+vai|nyabagathula\s+vai|gnyabagam\s+vai)\b[:,]?\s*(.+)$/i);
  if (remember) {
    const text = remember[1].trim();
    api.onAddMemory(text);
    return reply("ai.r.memorySaved", { text });
  }

  // ---- Forget ----
  const forget =
    clean.match(/^(?:forget|marandhu\s+vidu|marakka)\s+(?:the\s+|memory\s+)?(.+)$/i) ||
    clean.match(/^(?:remove|delete)\s+(?:the\s+)?memory\s*[:\-]?\s*(.+)$/i);
  if (forget) {
    const query = forget[1].trim();
    const found = state.memories.find((memory) => matches(memory.text, query));
    if (!found) return reply("ai.r.memoryNotFound", { query });
    api.onDeleteMemory(found.id);
    return reply("ai.r.memoryRemoved", { text: found.text });
  }

  // ---- List memories ----
  const wantsList = /\b(list|show|view|display|what|whats|which|all|my|enna|engal|paar|kattu)\b/i.test(lower);
  if (
    /\bmemor(?:y|ies)\b/i.test(lower) ||
    (/^(what|ennala)\b/i.test(lower) && /\b(remember|nyabagam)\b/i.test(lower)) ||
    /^nyabagangal\b/i.test(lower)
  ) {
    if (state.memories.length === 0) return reply("ai.r.noMemories");
    const items = state.memories.map((memory) => `• ${memory.text}`).join("\n");
    return reply("ai.r.memoriesList", { items });
  }

  // ---- List to-dos ----
  if (/\b(to-?dos?)\b/i.test(lower) && wantsList) {
    const allTodos = state.notes.flatMap((note) => note.todos);
    if (allTodos.length === 0) return reply("ai.r.noTodos");
    const items = allTodos.map((todo) => `• ${todo.done ? "✓" : "☐"} ${todo.text}`).join("\n");
    return reply("ai.r.todosList", { items });
  }

  // ---- List notes ----
  if (/\b(notes?|kurippugal|kurippu)\b/i.test(lower) && wantsList) {
    if (state.notes.length === 0) return reply("ai.r.noNotes");
    const items = state.notes.map((note) => {
      const pending = note.todos.filter((todo) => !todo.done).length;
      const meta = pending > 0 ? ` (${pending} to-do${pending > 1 ? "s" : ""})` : "";
      return `• ${note.pinned ? "📌 " : ""}${note.title}${meta}`;
    }).join("\n");
    return reply("ai.r.notesList", { items });
  }

  // ---- List tasks ----
  if (/\b(tasks?|vela|velai|velaigal|velagal)\b/i.test(lower) && wantsList) {
    if (state.tasks.length === 0) return reply("ai.r.noTasks");
    const items = state.tasks.map((task) => `• ${task.done ? "✓" : "☐"} ${task.title} — ${task.due}`).join("\n");
    return reply("ai.r.tasksList", { items });
  }

  // ---- Log expense ----
  const spent = clean.match(/(?:spent|spend|expense|paid|pay|selavu|selavittu)\s*(?:rs\.?|₹|\$)?\s*(\d+(?:\.\d+)?)(?:\s+(?:on|for|towards|to|ku|kku|la|in)?\s*(.*))?$/i);
  if (spent) {
    const amount = Number(spent[1]);
    if (Number.isFinite(amount) && amount > 0) {
      const category = (spent[2] || "General").replace(/^(?:on|for|towards|to|ku|kku|la|in)\s+/i, "").trim() || "General";
      api.onAddTx({ title: cap(category), amount, type: "expense", account: "Cash", category, date: todayISO() });
      return reply("ai.r.addedExpense", { category, amount: fmtMoney(amount, currency) });
    }
  }

  // ---- Log income ----
  const income = clean.match(/(?:income|earned|earn|received|receive|got|varumanam|sambalam)\s*(?:rs\.?|₹|\$)?\s*(\d+(?:\.\d+)?)(?:\s+(?:from|for|as|via|la|ku)?\s*(.*))?$/i);
  if (income) {
    const amount = Number(income[1]);
    if (Number.isFinite(amount) && amount > 0) {
      const category = (income[2] || "Income").trim() || "Income";
      api.onAddTx({ title: cap(category), amount, type: "income", account: "Bank", category, date: todayISO() });
      return reply("ai.r.addedIncome", { amount: fmtMoney(amount, currency), category });
    }
  }

  // ---- List transactions ----
  if (/\b(transactions?|expenses?|income|money|panam|selavu|varumanam)\b/i.test(lower) && wantsList) {
    if (state.txs.length === 0) return reply("ai.r.txEmpty");
    const totalIncome = state.txs.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
    const totalExpense = state.txs.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
    const items = state.txs.slice(0, 8).map((tx) =>
      `• ${tx.type === "income" ? "+" : "−"}${fmtMoney(tx.amount, currency)} — ${tx.title}`
    ).join("\n");
    return reply("ai.r.txList", {
      items,
      income: fmtMoney(totalIncome, currency),
      expense: fmtMoney(totalExpense, currency),
      balance: fmtMoney(totalIncome - totalExpense, currency),
    });
  }

  // ---- Focus timer ----
  const timer = clean.match(/(?:set\s+(?:a\s+)?timer|timer|focus|neram|nneram)\s*(?:for|to|ku)?\s*(\d{1,3})\s*(?:min(?:ute)?s?|nimisham|nim)?\b/i);
  if (timer) {
    const mins = Math.min(180, Math.max(1, Number(timer[1])));
    api.onSetTimer(mins * 60);
    api.onStartTimer();
    return reply("ai.r.timerSet", { mins });
  }

  // ---- Summary ----
  if (/\b(summarize|summary|progress|munnettram|munnettra)\b/i.test(lower)) {
    const open = state.tasks.filter((task) => !task.done).length;
    const done = state.tasks.filter((task) => task.done).length;
    const allTodos = state.notes.flatMap((note) => note.todos);
    const todoDone = allTodos.filter((todo) => todo.done).length;
    const openLedger = state.ledger.filter((entry) => entry.status !== "settled");
    const receivable = openLedger.filter((entry) => entry.type === "receivable").reduce((sum, entry) => sum + entry.amount, 0);
    const payable = openLedger.filter((entry) => entry.type === "payable").reduce((sum, entry) => sum + entry.amount, 0);
    const totalIncome = state.txs.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
    const totalExpense = state.txs.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
    return reply("ai.r.summary", {
      done, open, notes: state.notes.length, todoDone, todoTotal: allTodos.length,
      receivable: fmtMoney(receivable, currency), payable: fmtMoney(payable, currency),
      income: fmtMoney(totalIncome, currency), expense: fmtMoney(totalExpense, currency),
      balance: fmtMoney(totalIncome - totalExpense, currency),
    });
  }

  return reply("ai.r.fallback");
}
