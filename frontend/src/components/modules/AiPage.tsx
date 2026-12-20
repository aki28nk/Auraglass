import { useEffect, useRef, useState } from "react";
import { Brain, Send, Sparkles, X } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, todayISO, type AppState, type Task, type Tx } from "../../lib/store";
import { t, type TranslationKey } from "../../lib/i18n";
import { discoverEgg } from "../../lib/eggs";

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
  onPauseTimer: () => void;
  onResetTimer: (seconds?: number, label?: string) => void;
};

const CHIPS: Array<{ label: TranslationKey; command: string }> = [
  { label: "ai.chipProgress", command: "summarize my progress" },
  { label: "ai.chipAddTask", command: "add task revise DSA tomorrow" },
  { label: "ai.chipList", command: "list tasks" },
  { label: "ai.chipNote", command: "add note Physics formulas" },
  { label: "ai.chipTodo", command: "add todo buy milk" },
  { label: "ai.chipExpense", command: "spent 250 on food" },
  { label: "ai.chipIncome", command: "income 5000 salary" },
  { label: "ai.chipListExpense", command: "list expenses" },
  { label: "ai.chipRemember", command: "remember I prefer morning study" },
];

const norm = (s: string) => s.toLowerCase().replace(/[“”"'?!.,:;]/g, " ").replace(/\s+/g, " ").trim();
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// Pick the strongest match so "call bank" never silently edits "call mom".
function findBest<T>(items: T[], getText: (item: T) => string, query: string): T | undefined {
  const q = norm(query);
  if (!q) return undefined;
  let best: T | undefined;
  let bestScore = 0;
  for (const item of items) {
    const text = norm(getText(item));
    if (!text) continue;
    let score = 0;
    if (text === q) score = 100;
    else if (` ${text} `.includes(` ${q} `)) score = 90;
    else if (text.includes(q)) score = 80;
    else if (q.includes(text)) score = 60;
    else {
      const queryWords = q.split(" ").filter((word) => word.length > 2);
      const textWords = text.split(" ").filter((word) => word.length > 2);
      if (queryWords.length && queryWords.every((word) => text.includes(word))) score = 40;
      else if (queryWords.length) {
        const hits = queryWords.filter((word) => textWords.some((tw) => tw.includes(word) || word.includes(tw))).length;
        if (hits > 0) score = Math.round((hits / queryWords.length) * 30);
      }
    }
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return bestScore >= 30 ? best : undefined;
}

function cleanCategory(rest: string, fallback: string) {
  const value = (rest || "")
    .replace(/^(?:(?:on|for|towards|to|at|in|from|as|via|of|about|ku|kku|la|a|an|the|my|some)\s+)+/i, "")
    .replace(/[.!?]+$/g, "")
    .trim();
  return value || fallback;
}

function stripWakeWords(text: string) {
  let out = text.trim();
  let prev = "";
  while (out && out !== prev) {
    prev = out;
    out = out.replace(
      /^(?:hey|hi|hello|ok|okay|please|pls|can you|could you|would you|will you|i want you to|i want to|i need to|i need|help me to|help me|enna|aki ai|aki|konjam|seri)\b[\s,:-]*/i,
      "",
    ).trim();
  }
  return out;
}

export function AiPage({
  state, onAddChat, onClear, onAddTask, onToggleTask, onDeleteTask, onAddNote, onDeleteNote,
  onAddTodo, onRemoveTodo, onAddTx, onDeleteTx, onAddMemory, onDeleteMemory, onSetTimer,
  onStartTimer, onPauseTimer, onResetTimer,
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
  onPauseTimer: AiApi["onPauseTimer"];
  onResetTimer: AiApi["onResetTimer"];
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
      onAddTx, onDeleteTx, onAddMemory, onDeleteMemory, onSetTimer, onStartTimer, onPauseTimer, onResetTimer,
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
              <button key={chip.command} type="button" className="chip chip-btn" onClick={() => send(chip.command)}>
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
  const clean = rawInput.trim().replace(/[.!?]+$/g, "").replace(/\s+/g, " ");
  const reply = (key: TranslationKey, vars?: Record<string, string | number>) => t(lang, key, vars);
  const name = state.profile?.name || "there";

  // Greeting
  if (/^vanakkam\b/i.test(clean)) {
    return reply("ai.r.vanakkam");
  }
  if (/^(hi|hello|hey|hai|vanakkam)(\s+\w+){0,2}$/i.test(clean)) {
    return reply("ai.r.hi", { name });
  }
  // Help
  if (/^(help|commands|udhavi)(\s+pannu)?$/i.test(clean)) {
    return reply("ai.r.help");
  }

  const c = stripWakeWords(clean) || clean;
  const lower = c.toLowerCase();
  // Easter egg: whisper about Murugan.
  if (/\b(murugan|muruga)\b/i.test(lower) && !/^(add|create|make|new|set|put|log|remind)\b/i.test(lower)) {
    discoverEgg("murugan");
    return reply("ai.r.murugan");
  }
  const wantsList = /\b(list|show|view|display|see|what(?:'s|s)?|which|all|my|pending|open|remaining|incomplete|count|how many|how much|enna|engal|paar|kattu|irukka)\b/i.test(lower);

  // ---- Add task ----
  const taskCore =
    c.match(/^(?:add|create|make|new|set|put|log|seru|sethu|podhu)\s+(?:me\s+|a\s+|an\s+|new\s+|one\s+|oru\s+|urgent\s+|important\s+|high(?:[-\s]+priority)?\s+|low(?:[-\s]+priority)?\s+)*(?:task|vela|velai)\s*(?:to\s+|called\s+|titled\s+|named\s+)?[:\-]?\s*(.+)$/i) ||
    c.match(/^(?:task|vela|velai)\s*[:\-]\s*(.+)$/i) ||
    c.match(/^(?:add|create|make|new|seru)\s+(.+?)\s+(?:as\s+|to\s+|into\s+)?(?:my\s+|the\s+|a\s+)?(?:tasks?|to-?do\s+list|velaigal)\s*$/i) ||
    c.match(/^(?:remind\s+me\s+to|remember\s+to)\s+(.+)$/i) ||
    c.match(/^(?:task|vela|velai)\s+(?:add|create|new|seru|sethu)\s*[:\-]?\s*(.+)$/i);
  if (taskCore) {
    const rawTitle = taskCore[1].trim();
    const due = /\b(tomorrow|naalai|naalaiku)\b/i.test(clean)
      ? "Tomorrow"
      : /\b(next week|adutha vaaram)\b/i.test(clean)
        ? "Next week"
        : "Today";
    const title = rawTitle
      .replace(/\b(by|on|before|for)?\s*(today|tomorrow|tonight|evening|morning|next week|naalai|naalaiku|innu|indru|adutha vaaram)\b/gi, "")
      .replace(/\s+/g, " ")
      .replace(/^[,\-:\s]+|[,\-:\s]+$/g, "")
      .trim() || "New task";
    const priority: Task["priority"] = /\b(urgent|high(?:[-\s]+priority)?|important|mukkiyam)\b/i.test(clean)
      ? "High"
      : /\b(low(?:[-\s]+priority)?|later|someday|kuraivu)\b/i.test(clean)
        ? "Low"
        : "Medium";
    api.onAddTask(title, priority, due, "ai");
    return reply("ai.r.addedTask", { title, due });
  }

  // ---- Add to-do ----
  const addTodo =
    c.match(/^(?:add|create|make|new|put|log|seru|sethu|podhu)\s+(?:me\s+|a\s+|an\s+|new\s+|one\s+|oru\s+)?(?:to-?do|todo|checklist\s+item)\s*(?:item\s+)?(?:to\s+|in\s+|called\s+|titled\s+|named\s+)?[:\-]?\s*(.+)$/i) ||
    c.match(/^(?:to-?do|todo)\s*[:\-]\s*(.+)$/i) ||
    c.match(/^(?:add|create|make|new|seru)\s+(.+?)\s+(?:as\s+|to\s+|into\s+)?(?:my\s+|the\s+|a\s+)?(?:to-?dos?|todo\s+list)\s*$/i) ||
    c.match(/^(?:to-?do|todo)\s+(?:add|create|seru|sethu)\s*[:\-]?\s*(.+)$/i);
  if (addTodo) {
    const text = addTodo[1].replace(/^[,\-:\s]+|[,\-:\s]+$/g, "").trim();
    if (text) {
      api.onAddTodo(text);
      return reply("ai.r.addedTodo", { text });
    }
  }

  // ---- Add note ----
  const addNote =
    c.match(/^(?:add|create|make|new|save|write|take|seru|ezhudu)\s+(?:me\s+|a\s+|an\s+|new\s+|one\s+|oru\s+)?(?:note|kurippu)\s*(?:called\s+|titled\s+|named\s+|about\s+|of\s+|on\s+|for\s+)?[:\-]?\s*(.+)$/i) ||
    c.match(/^(?:note|kurippu)\s*[:\-]\s*(.+)$/i) ||
    c.match(/^(?:note|kurippu)\s+(?:add|create|save|seru|ezhudu)\s*[:\-]?\s*(.+)$/i);
  if (addNote) {
    const content = addNote[1].trim();
    const parts = content.split(/\s*\|\s*|\s+[-–—]\s+/);
    const rawTitle = (parts[0] || content).replace(/^[,\-:\s]+|[,\-:\s]+$/g, "").trim();
    const body = parts.length > 1 ? parts.slice(1).join(" - ").trim() : content;
    const title = rawTitle.length > 48 ? `${rawTitle.slice(0, 48).trim()}…` : (rawTitle || "Note");
    api.onAddNote(title, body, "All");
    return reply("ai.r.addedNote", { title });
  }

  // ---- Remove task ----
  const delTask =
    c.match(/^(?:remove|delete|drop|clear|neeku|neekidu)\s+(?:the\s+|my\s+|a\s+|an\s+|that\s+|this\s+)?(?:task|vela|velai)\s*[:\-]?\s*(.+)$/i) ||
    c.match(/^(?:remove|delete|drop|neeku|neekidu)\s+(.+?)\s+(?:from\s+)?(?:my\s+|the\s+)?(?:tasks?|vela|velai)(?:\s+list)?$/i) ||
    c.match(/^(?:task|vela|velai)\s+(.+?)\s+(?:remove|delete|neeku|neekidu)(?:\s+pannu)?$/i);
  if (delTask) {
    const query = delTask[1].trim();
    const found = findBest(state.tasks, (task) => task.title, query);
    if (!found) return reply("ai.r.taskNotFound", { query });
    api.onDeleteTask(found.id);
    return reply("ai.r.removedTask", { title: found.title });
  }

  // ---- Complete task ----
  const doneTask =
    c.match(/^(?:complete|finish|done|tick|mudichu|mudikku|mudikkavum)\s+(?:off\s+|as\s+done\s+|done\s+|the\s+|my\s+|a\s+|this\s+)?(?:task|vela|velai)?\s*[:\-]?\s*(.+)$/i) ||
    c.match(/^(?:mark|set)\s+(.+?)\s+(?:as\s+)?(?:done|complete|completed|finished)$/i);
  if (doneTask) {
    const query = doneTask[1].replace(/\b(as\s+)?(done|complete|completed|finished)\b/gi, "").trim();
    const found = query ? findBest(state.tasks, (task) => task.title, query) : undefined;
    if (found) {
      if (!found.done) api.onToggleTask(found.id);
      return reply("ai.r.taskDone", { title: found.title });
    }
    return reply("ai.r.taskNotFound", { query });
  }

  // ---- Remove note ----
  const delNote =
    c.match(/^(?:remove|delete|drop|neeku|neekidu)\s+(?:the\s+|my\s+|a\s+|an\s+|that\s+)?(?:note|kurippu)\s*[:\-]?\s*(.+)$/i) ||
    c.match(/^(?:remove|delete|drop|neeku|neekidu)\s+(.+?)\s+(?:from\s+)?(?:my\s+|the\s+)?(?:notes?|kurippugal|kurippu)$/i) ||
    c.match(/^(?:note|kurippu)\s+(.+?)\s+(?:remove|delete|neeku|neekidu)(?:\s+pannu)?$/i);
  if (delNote) {
    const query = delNote[1].trim();
    const found = findBest(state.notes, (note) => `${note.title} ${note.body}`, query);
    if (!found) return reply("ai.r.noteNotFound", { query });
    api.onDeleteNote(found.id);
    return reply("ai.r.removedNote", { title: found.title });
  }

  // ---- Remove to-do ----
  const delTodo =
    c.match(/^(?:remove|delete|drop|neeku|neekidu)\s+(?:the\s+|my\s+|a\s+|an\s+|that\s+)?(?:to-?do|todo)\s*[:\-]?\s*(.+)$/i) ||
    c.match(/^(?:remove|delete|drop|neeku|neekidu)\s+(.+?)\s+(?:from\s+)?(?:my\s+|the\s+)?(?:to-?dos?|todo\s+list)$/i) ||
    c.match(/^(?:to-?do|todo)\s+(.+?)\s+(?:remove|delete|neeku|neekidu)(?:\s+pannu)?$/i);
  if (delTodo) {
    const query = delTodo[1].trim();
    const allTodos = state.notes.flatMap((note) => note.todos);
    const found = findBest(allTodos, (todo) => todo.text, query);
    if (!found) return reply("ai.r.todoNotFound", { query });
    api.onRemoveTodo(found.text);
    return reply("ai.r.removedTodo", { text: found.text });
  }

  // ---- Remove transaction ----
  const delTx = c.match(/^(?:remove|delete|undo|drop|neeku|neekidu)\s+(?:the\s+|my\s+|a\s+|an\s+|last\s+|that\s+|this\s+)?(?:expense|income|transaction|entry)\s*[:\-]?\s*(.*)$/i);
  if (delTx) {
    const query = delTx[1].trim();
    const kind = /\b(expense|selavu)\b/i.test(c) ? "expense" : /\b(income|varumanam|sambalam)\b/i.test(c) ? "income" : null;
    const found = query
      ? findBest(state.txs.filter((tx) => !kind || tx.type === kind), (tx) => `${tx.title} ${tx.category} ${tx.amount}`, query)
      : (kind ? state.txs.find((tx) => tx.type === kind) : state.txs[0]);
    if (!found) return reply("ai.r.txNotFound", { query: query || (kind === "income" ? "income" : kind === "expense" ? "expense" : "transaction") });
    api.onDeleteTx(found.id);
    return reply("ai.r.removedTx", { title: found.title });
  }

  // ---- Remember ----
  const remember = c.match(/^(?:remember|note\s+down|keep\s+in\s+mind|nyabagam\s+vai|nyabagathula\s+vai|gnyabagam\s+vai)\b[:,]?\s*(?:that\s+)?(.+)$/i);
  if (remember) {
    const text = remember[1].trim();
    api.onAddMemory(text);
    return reply("ai.r.memorySaved", { text });
  }

  // ---- Forget ----
  const forget =
    c.match(/^(?:forget|marandhu\s+vidu|marakka)\s+(?:the\s+|memory\s+|about\s+)?(.+)$/i) ||
    c.match(/^(?:remove|delete)\s+(?:the\s+)?memory\s*[:\-]?\s*(.+)$/i);
  if (forget) {
    const query = forget[1].trim();
    const found = findBest(state.memories, (memory) => memory.text, query);
    if (!found) return reply("ai.r.memoryNotFound", { query });
    api.onDeleteMemory(found.id);
    return reply("ai.r.memoryRemoved", { text: found.text });
  }

  // ---- List memories ----
  if (
    /\bmemor(?:y|ies)\b/i.test(lower) ||
    (/^(what|ennala)\b/i.test(lower) && /\b(remember|nyabagam)\b/i.test(lower)) ||
    /^nyabagangal\b/i.test(lower) ||
    /\bwhat\s+do\s+you\s+(remember|know)\b/i.test(lower)
  ) {
    if (state.memories.length === 0) return reply("ai.r.noMemories");
    const items = state.memories.map((memory) => `• ${memory.text}`).join("\n");
    return reply("ai.r.memoriesList", { items });
  }

  // ---- Focus timer ----
  if (/^(?:pause|stop|hold)\s+(?:the\s+|my\s+)?(?:timer|pomodoro|pomo|focus|neram)(?:\s+timer)?$/i.test(c)) {
    api.onPauseTimer();
    return reply("ai.r.timerPaused");
  }
  if (/^(?:reset|restart|cancel)\s+(?:the\s+|my\s+)?(?:timer|pomodoro|pomo|focus|neram)(?:\s+timer)?(?:\s+to\s+25(?:\s*min(?:ute)?s?)?)?$/i.test(c)) {
    api.onResetTimer();
    return reply("ai.r.timerReset");
  }
  if (/^(?:start|resume|run|continue|go)\s+(?:the\s+|my\s+)?(?:timer|pomodoro|pomo|focus|neram)(?:\s+timer)?$/i.test(c)) {
    api.onStartTimer();
    return reply("ai.r.timerStarted");
  }
  const timer =
    c.match(/^(?:set|start|begin|open|run|do)?\s*(?:a\s+|an\s+|my\s+|the\s+|focus\s+|pomodoro\s+|pomo\s+)?(?:timer|pomodoro|pomo|focus|neram)\s*(?:for|to|of|at|ku)?\s*(\d{1,3})\s*(?:min(?:ute)?s?|mins?|nimisham|nim)?(?:\s+.*)?$/i) ||
    c.match(/^(?:set|start|begin)\s+(?:a\s+|an\s+|my\s+|the\s+)?(\d{1,3})\s*(?:min(?:ute)?s?|mins?|nimisham|nim)\s*(?:focus\s+|pomodoro\s+|pomo\s+)?(?:timer|pomodoro|pomo|focus|neram)$/i) ||
    c.match(/^(\d{1,3})\s*(?:min(?:ute)?s?|mins?|nimisham|nim)\s*(?:focus\s+|pomodoro\s+)?(?:timer|pomodoro|focus|neram)$/i) ||
    c.match(/^(?:set|start|begin)\s+(?:a\s+|an\s+|my\s+|the\s+)?(?:timer|pomodoro|pomo|focus|neram)(?:\s+for)?\s*(\d{1,3})\s*(?:min(?:ute)?s?|mins?|nimisham|nim)?$/i);
  if (timer) {
    const mins = Math.min(180, Math.max(1, Number(timer[1])));
    api.onSetTimer(mins * 60);
    api.onStartTimer();
    return reply("ai.r.timerSet", { mins });
  }
  if (/^(?:set|start|begin|open)\s+(?:a\s+|the\s+|my\s+)?(?:pomodoro|focus\s+timer|timer|focus|neram)(?:\s+timer)?$/i.test(c)) {
    api.onStartTimer();
    return reply("ai.r.timerStarted");
  }

  // ---- Summary ----
  if (/\b(summarize|summary|progress|overview|report|munnettram|munnettra)\b/i.test(lower)) {
    const open = state.tasks.filter((task) => !task.done).length;
    const done = state.tasks.filter((task) => task.done).length;
    const allTodos = state.notes.flatMap((note) => note.todos);
    const todoDone = allTodos.filter((todo) => todo.done).length;
    const openLedger = state.ledger.filter((entry) => entry.status !== "settled");
    const receivable = openLedger.filter((entry) => entry.type === "receivable").reduce((sum, entry) => sum + entry.amount, 0);
    const payable = openLedger.filter((entry) => entry.type === "payable").reduce((sum, entry) => sum + entry.amount, 0);
    const incomeTxs = state.txs.filter((tx) => tx.type === "income");
    const expenseTxs = state.txs.filter((tx) => tx.type === "expense");
    const totalIncome = incomeTxs.reduce((sum, tx) => sum + tx.amount, 0);
    const totalExpense = expenseTxs.reduce((sum, tx) => sum + tx.amount, 0);
    const priorityRank: Record<Task["priority"], number> = { High: 0, Medium: 1, Low: 2 };
    const topTask = [...state.tasks]
      .filter((task) => !task.done)
      .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])[0];
    const expenseByCategory = new Map<string, number>();
    for (const tx of expenseTxs) {
      const key = tx.category || "General";
      expenseByCategory.set(key, (expenseByCategory.get(key) ?? 0) + tx.amount);
    }
    const topExpense = [...expenseByCategory.entries()].sort((a, b) => b[1] - a[1])[0];
    return reply("ai.r.summary", {
      done, open, notes: state.notes.length, todoDone, todoTotal: allTodos.length,
      receivable: fmtMoney(receivable, currency), payable: fmtMoney(payable, currency),
      income: fmtMoney(totalIncome, currency), expense: fmtMoney(totalExpense, currency),
      balance: fmtMoney(totalIncome - totalExpense, currency),
      topCategory: topExpense ? `${cap(topExpense[0])} ${fmtMoney(topExpense[1], currency)}` : "—",
      topTask: topTask ? topTask.title : "—",
    });
  }

  // ---- List to-dos ----
  if (/\b(to-?dos?|todo)\b/i.test(lower) && wantsList) {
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
  const expenseMatchers: RegExp[] = [
    /^(?:i\s+)?(?:spent|spend|paid|pay|gave)\s+(?:rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s*(.*)$/i,
    /^(?:expense|spent|selavu|selavittu)\s*(?:of\s+|rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s*(.*)$/i,
    /^(?:add|log|record|create|new|seru|note\s+down)\s+(?:an?\s+|new\s+|my\s+|oru\s+)?(?:expense|spend|spending|selavu)\s*(?:of\s+|for\s+|rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s*(.*)$/i,
    /^(?:add|log|record|create|new|seru)\s+(?:an?\s+|new\s+|my\s+|oru\s+)?(?:rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s+(?:on|for|towards|to)\s+(.+)$/i,
    /^(?:rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s+(?:on|for|towards|to)\s+(.+)$/i,
  ];
  for (const matcher of expenseMatchers) {
    const match = c.match(matcher);
    if (!match) continue;
    const amount = Number(match[1]);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const category = cleanCategory(match[2] || "", "General");
    api.onAddTx({ title: cap(category), amount, type: "expense", account: "Cash", category, date: todayISO() });
    return reply("ai.r.addedExpense", { category: cap(category), amount: fmtMoney(amount, currency) });
  }

  // ---- Log income ----
  const incomeMatchers: RegExp[] = [
    /^(?:i\s+)?(?:earned|earn|received|receive|got|get|gained)\s+(?:rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s*(.*)$/i,
    /^(?:income|varumanam|sambalam|salary)\s*(?:of\s+|rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s*(.*)$/i,
    /^(?:add|log|record|create|new|seru)\s+(?:an?\s+|new\s+|my\s+|oru\s+)?(?:income|earning|salary|varumanam|sambalam)\s*(?:of\s+|from\s+|for\s+|rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s*(.*)$/i,
    /^(?:add|log|record|create|new|seru)\s+(?:an?\s+|new\s+|my\s+|oru\s+)?(?:rs\.?|inr|₹|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|dollars?)?\s+(?:as|from)\s+(.+?)\s*(?:income|salary|sambalam)?$/i,
  ];
  if (!/\b(expense|expenses|selavu|spend|spent)\b/i.test(lower)) {
    for (const matcher of incomeMatchers) {
      const match = c.match(matcher);
      if (!match) continue;
      const amount = Number(match[1]);
      if (!Number.isFinite(amount) || amount <= 0) continue;
      let category = cleanCategory(match[2] || "", "");
      if (!category) category = /\b(salary|sambalam)\b/i.test(c) ? "Salary" : "Income";
      api.onAddTx({ title: cap(category), amount, type: "income", account: "Bank", category, date: todayISO() });
      return reply("ai.r.addedIncome", { amount: fmtMoney(amount, currency), category: cap(category) });
    }
  }

  // ---- List transactions ----
  if (
    (/\b(transactions?|expenses?|spendings?|spent|spend|income|earnings?|money|balance|panam|selavu|varumanam|sambalam)\b/i.test(lower) && wantsList) ||
    /^(?:transactions?|expenses?|income|money|balance|panam|selavu|varumanam)$/i.test(c)
  ) {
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

  return reply("ai.r.fallback");
}
