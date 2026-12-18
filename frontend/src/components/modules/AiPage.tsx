import { useEffect, useRef, useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, todayISO, type AppState, type Task, type Tx } from "../../lib/store";

export function AiPage({ state, onAddChat, onClear, onAddTask, onAddTx, onAddNote, onSetTimer, onStartTimer }: {
  state: AppState;
  onAddChat:(role:"user"|"assistant", text:string)=>void;
  onClear:()=>void;
  onAddTask:(title:string, priority:Task["priority"], due:string, tag:string)=>void;
  onAddTx:(tx:Omit<Tx,"id">)=>void;
  onAddNote:(title:string, body:string, tag:"All"|"Specs"|"To-Do")=>void;
  onSetTimer:(s:number)=>void;
  onStartTimer:()=>void;
}) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const currency = state.profile?.currency ?? "INR";

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [state.chats.length]);

  const send = (text?: string) => {
    const raw = (text ?? input).trim();
    if (!raw) return;
    haptic(8);
    const reply = handleCommand(raw, state, { onAddTask, onAddTx, onAddNote, onSetTimer, onStartTimer }, currency);
    onAddChat("user", raw);
    onAddChat("assistant", reply);
    setInput("");
  };

  const chips = ["Summarize my progress", "Add task revise DSA tomorrow", "Spent 250 on food", "Set timer 25", "Create note project idea"];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div><p className="eyebrow">On-device assistant</p><h1 className="page-title">Aki AI</h1><p className="page-sub">Ask in plain language. It can take real actions in your app.</p></div>
        <button className="pill ghost" onClick={()=>{haptic(6); onClear();}}>Clear chat</button>
      </div>
      <div className="grid-cards">
        <GlassCard title="Chat" subtitle="Private · works offline" className="span-12" action={<span className="badge">Ready</span>}>
          <div className="chat-box">
            {state.chats.map(m => (
              <div key={m.id} className={`chat-bubble ${m.role}`}>{m.text.split("\n").map((line,i)=><p key={i} style={{margin: i? "6px 0 0":"0"}}>{line}</p>)}</div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="chip-wrap ai-prompts">
            {chips.map(c => <button key={c} className="chip chip-btn" onClick={()=>send(c)}>{c}</button>)}
          </div>
          <form className="chat-input-row" onSubmit={(e)=>{e.preventDefault(); send();}}>
            <input className="input-glass" placeholder="Try: spent 250 on food" value={input} onChange={e=>setInput(e.target.value)} />
            <button className="pill primary pressable" type="submit">Send</button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}

function handleCommand(raw: string, state: AppState, api: any, currency: "INR"|"USD"): string {
  const t = raw.toLowerCase().trim();

  if (t.includes("summarize") || t.includes("summary") || t.includes("progress")) {
    const open = state.tasks.filter(x=>!x.done).length;
    const done = state.tasks.filter(x=>x.done).length;
    const income = state.txs.filter(x=>x.type==="income").reduce((a,b)=>a+b.amount,0);
    const expense = state.txs.filter(x=>x.type==="expense").reduce((a,b)=>a+b.amount,0);
    return `Here’s your progress:\n• Tasks: ${done} done, ${open} open\n• Notes: ${state.notes.length}\n• Income: ${fmtMoney(income,currency)}\n• Expense: ${fmtMoney(expense,currency)}\n• Balance: ${fmtMoney(income-expense,currency)}\n\nNext best move: finish your highest-priority open task.`;
  }

  const taskMatch = raw.match(/(?:add|create)\s+task\s+(.+)/i);
  if (taskMatch) {
    const title = taskMatch[1].replace(/\b(today|tomorrow)\b/i, "").trim();
    const due = /tomorrow/i.test(raw) ? "Tomorrow" : "Today";
    api.onAddTask(title || "New task", /urgent|high/i.test(raw)?"High":"Medium", due, "ai");
    return `Done — I added task: “${title || "New task"}” (${due}).`;
  }

  const spent = raw.match(/(?:spent|expense|pay|paid)\s+(?:rs\.?\s*|₹\s*|\$?\s*)?(\d+(?:\.\d+)?)(?:\s+(?:on|for)\s+(.+))?/i);
  if (spent) {
    const amt = Number(spent[1]); const cat = (spent[2] || "General").trim();
    api.onAddTx({ title: cat.charAt(0).toUpperCase()+cat.slice(1), amount: amt, type:"expense", account:"Cash", category: cat, date: todayISO() });
    return `Logged expense: ${fmtMoney(amt, currency)} for ${cat}.`;
  }

  const income = raw.match(/(?:income|earned|received|got)\s+(?:rs\.?\s*|₹\s*|\$?\s*)?(\d+(?:\.\d+)?)(?:\s+(?:from|for)\s+(.+))?/i);
  if (income) {
    const amt = Number(income[1]); const cat = (income[2] || "Income").trim();
    api.onAddTx({ title: cat.charAt(0).toUpperCase()+cat.slice(1), amount: amt, type:"income", account:"Bank", category: cat, date: todayISO() });
    return `Logged income: ${fmtMoney(amt, currency)} (${cat}).`;
  }

  const noteMatch = raw.match(/(?:add|create|make)\s+note\s+(.+)/i);
  if (noteMatch) {
    const content = noteMatch[1].trim();
    api.onAddNote(content.slice(0,40) || "New note", content, "All");
    return `Saved a note: “${content.slice(0,40) || "New note"}”.`;
  }

  const timer = raw.match(/(?:set\s+timer|timer|focus)\s+(\d{1,3})/i);
  if (timer) {
    const mins = Math.max(1, Number(timer[1]));
    api.onSetTimer(mins*60);
    api.onStartTimer();
    return `Focus timer set for ${mins} minutes and started.`;
  }

  if (/\b(hi|hello|hey)\b/.test(t)) return `Hey ${state.profile?.name || "there"} 👋 I’m here. Tell me what to add or track.`;
  if (t.includes("help")) return `I can help with:\n• Add task ...\n• Spent 250 on food\n• Income 5000 salary\n• Create note ...\n• Set timer 25\n• Summarize my progress`;

  return "I can add tasks, log expenses/income, create notes, set timers, or summarize progress. Try a quick prompt above.";
}
