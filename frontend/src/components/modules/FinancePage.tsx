import { useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, type AppState, type Tx } from "../../lib/store";

export function FinancePage({ state, onAdd, onDelete }: { state: AppState; onAdd: (tx: Omit<Tx,"id"|"date">)=>void; onDelete:(id:string)=>void; }) {
  const currency = state.profile?.currency ?? "INR";
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<Tx["type"]>("expense");
  const [account, setAccount] = useState("Cash");
  const [category, setCategory] = useState("General");

  const income = state.txs.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
  const expense = state.txs.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);
  const balance = income - expense;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!title.trim() || !Number.isFinite(val) || val <= 0) return;
    onAdd({ title: title.trim(), amount: val, type, account: account.trim()||"Cash", category: category.trim()||"General" });
    setTitle(""); setAmount("");
  };

  return (
    <div className="page-stack">
      <div className="page-header"><div><p className="eyebrow">Money & plan</p><h1 className="page-title">Money & Accounting</h1><p className="page-sub">Track in {currency === "INR" ? "rupees" : "dollars"}. Your data stays on this device.</p></div></div>
      <div className="grid-cards">
        <GlassCard title="Add transaction" subtitle="Income or expense" className="span-4">
          <form onSubmit={submit} className="form-stack">
            <input className="input-glass" placeholder="Title (e.g. Groceries)" value={title} onChange={e=>setTitle(e.target.value)} />
            <input className="input-glass" placeholder={`Amount (${currency})`} type="number" min="0" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} />
            <div className="row-2">
              <select className="input-glass" value={type} onChange={e=>setType(e.target.value as Tx["type"])}>
                <option value="expense">Expense</option><option value="income">Income</option>
              </select>
              <input className="input-glass" placeholder="Account" value={account} onChange={e=>setAccount(e.target.value)} />
            </div>
            <input className="input-glass" placeholder="Category" value={category} onChange={e=>setCategory(e.target.value)} />
            <button className="pill primary" type="submit">Save transaction</button>
          </form>
        </GlassCard>

        <GlassCard title="Overview" subtitle="Live totals" className="span-8">
          <div className="kpi-row">
            <div><div className="kpi-label">Income</div><div className="metric-value mono">{fmtMoney(income, currency)}</div></div>
            <div><div className="kpi-label">Expense</div><div className="metric-value mono">{fmtMoney(expense, currency)}</div></div>
            <div><div className="kpi-label">Balance</div><div className="metric-value mono">{fmtMoney(balance, currency)}</div></div>
          </div>
          <div className="bars" style={{marginTop:16}}>
            <div className="bar-col"><div className="bar income" style={{height:`${Math.max(8, income===0&&expense===0?8:(income/Math.max(income,expense,1))*100)}%`}} /><span>Income</span></div>
            <div className="bar-col"><div className="bar expense" style={{height:`${Math.max(8, income===0&&expense===0?8:(expense/Math.max(income,expense,1))*100)}%`}} /><span>Expense</span></div>
            <div className="bar-col"><div className="bar net" style={{height:`${Math.max(8, (Math.abs(balance)/Math.max(income,expense,1))*100)}%`}} /><span>Balance</span></div>
          </div>
        </GlassCard>

        <GlassCard title="Transactions" subtitle={state.txs.length ? `${state.txs.length} records` : "No records yet"} className="span-12">
          {state.txs.length === 0 ? <p className="muted">No transactions yet. Add your first one above.</p> : (
            <ul className="list-clean">
              {state.txs.map(t => (
                <li key={t.id} className="list-row">
                  <div>
                    <div>{t.title}</div>
                    <div className="muted" style={{fontSize:12}}>{t.type} · {t.account} · {t.category} · {t.date}</div>
                  </div>
                  <div style={{display:"flex", gap:10, alignItems:"center"}}>
                    <span className="mono" style={{color: t.type==="income" ? "var(--success)" : "var(--danger)", fontWeight:700}}>
                      {t.type==="income" ? "+" : "-"}{fmtMoney(t.amount, currency)}
                    </span>
                    <button className="pill ghost small" onClick={()=>onDelete(t.id)}>Delete</button>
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
