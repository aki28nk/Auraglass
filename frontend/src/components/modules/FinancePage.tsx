import { useMemo, useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, type AppState, type Tx } from "../../lib/store";

type ChartMode = "bar" | "pie" | "growth";

export function FinancePage({ state, onAdd, onDelete }: { state: AppState; onAdd: (tx: Omit<Tx,"id"|"date"> & {date?:string})=>void; onDelete:(id:string)=>void; }) {
  const currency = state.profile?.currency ?? "INR";
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<Tx["type"]>("expense");
  const [account, setAccount] = useState("Cash");
  const [category, setCategory] = useState("General");
  const [chart, setChart] = useState<ChartMode>("bar");
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0,7));

  const monthTxs = useMemo(() => state.txs.filter(t => t.date.startsWith(month)), [state.txs, month]);
  const income = monthTxs.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
  const expense = monthTxs.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);
  const balance = income - expense;

  const expenseByCat = useMemo(() => {
    const map = new Map<string, number>();
    monthTxs.filter(t=>t.type==="expense").forEach(t => map.set(t.category || "Other", (map.get(t.category||"Other")||0)+t.amount));
    return [...map.entries()].map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value);
  }, [monthTxs]);

  const growth = useMemo(() => {
    // last 6 months
    const out: {label:string; income:number; expense:number; net:number}[] = [];
    const now = new Date();
    for (let i=5;i>=0;i--) {
      const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
      const label = d.toLocaleString("en", {month:"short"});
      const txs = state.txs.filter(t=>t.date.startsWith(key));
      const inc = txs.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
      const exp = txs.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);
      out.push({label, income:inc, expense:exp, net:inc-exp});
    }
    return out;
  }, [state.txs]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!title.trim() || !Number.isFinite(val) || val <= 0) return;
    onAdd({ title: title.trim(), amount: val, type, account: account.trim()||"Cash", category: category.trim()||"General", date: todayISO() });
    haptic(10); setTitle(""); setAmount("");
  };
  function todayISO(){ return new Date().toISOString().slice(0,10); }

  const maxBar = Math.max(income, expense, 1);
  const pieTotal = expenseByCat.reduce((a,b)=>a+b.value,0) || 1;
  const pieColors = ["#c9a7d8","#f0b7a8","#9fd3c7","#f3d59a","#a9c7f5","#d8b1c2","#b7d7a8"];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div><p className="eyebrow">Money</p><h1 className="page-title">Money</h1><p className="page-sub">Track in {currency === "INR" ? "rupees" : "dollars"}. Charts use only your real records.</p></div>
        <input className="input-glass month-picker" type="month" value={month} onChange={e=>{haptic(4); setMonth(e.target.value);}} />
      </div>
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
            <button className="pill primary pressable" type="submit">Save transaction</button>
          </form>
        </GlassCard>

        <GlassCard title="Analytics" subtitle="Choose chart type" className="span-8" action={
          <div className="chip-wrap" style={{margin:0}}>
            {(["bar","pie","growth"] as const).map(m => (
              <button key={m} className={`chip chip-btn ${chart===m?"active":""}`} onClick={()=>{haptic(5); setChart(m);}}>{m==="bar"?"Bar":m==="pie"?"Pie":"Growth"}</button>
            ))}
          </div>
        }>
          <div className="kpi-row" style={{marginBottom:10}}>
            <div><div className="kpi-label">Income</div><div className="metric-value mono" style={{fontSize:22}}>{fmtMoney(income,currency)}</div></div>
            <div><div className="kpi-label">Expense</div><div className="metric-value mono" style={{fontSize:22}}>{fmtMoney(expense,currency)}</div></div>
            <div><div className="kpi-label">Balance</div><div className="metric-value mono" style={{fontSize:22}}>{fmtMoney(balance,currency)}</div></div>
          </div>

          {chart==="bar" && (
            <div className="chart-wrap">
              {monthTxs.length===0 ? <p className="muted">No data for this month yet. Add a transaction to see charts.</p> : (
                <div className="bars">
                  <div className="bar-col"><div className="bar-track"><div className="bar income" style={{height:`${Math.max(8,(income/maxBar)*100)}%`}} /></div><span>Income</span><small className="mono">{fmtMoney(income,currency)}</small></div>
                  <div className="bar-col"><div className="bar-track"><div className="bar expense" style={{height:`${Math.max(8,(expense/maxBar)*100)}%`}} /></div><span>Expense</span><small className="mono">{fmtMoney(expense,currency)}</small></div>
                  <div className="bar-col"><div className="bar-track"><div className="bar net" style={{height:`${Math.max(8,(Math.abs(balance)/maxBar)*100)}%`}} /></div><span>Balance</span><small className="mono">{fmtMoney(balance,currency)}</small></div>
                </div>
              )}
            </div>
          )}

          {chart==="pie" && (
            <div className="pie-layout">
              {expenseByCat.length===0 ? <p className="muted">No expense data for this month yet.</p> : (
                <>
                  <svg viewBox="0 0 42 42" className="pie-svg" aria-label="Expense pie chart">
                    <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="rgba(120,120,140,0.12)" strokeWidth="6" />
                    {(() => { let offset=25; return expenseByCat.map((s,i)=>{ const pct=(s.value/pieTotal)*100; const el=<circle key={s.label} cx="21" cy="21" r="15.915" fill="transparent" stroke={pieColors[i%pieColors.length]} strokeWidth="6" strokeDasharray={`${pct} ${100-pct}`} strokeDashoffset={offset} />; offset -= pct; return el; }); })()}
                  </svg>
                  <div className="legend">
                    {expenseByCat.map((s,i)=>(
                      <div key={s.label} className="legend-row"><span className="dot" style={{background:pieColors[i%pieColors.length]}} /> <span>{s.label}</span> <span className="mono muted">{fmtMoney(s.value,currency)}</span></div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {chart==="growth" && (
            <div className="growth-wrap">
              <svg viewBox="0 0 600 220" className="growth-svg" role="img" aria-label="Money growth chart">
                {(() => {
                  const max = Math.max(...growth.map(g=>Math.max(g.income,g.expense,Math.abs(g.net))),1);
                  const x = (i:number)=> 40 + i*(520/5);
                  const y = (v:number)=> 180 - (v/max)*140;
                  const line = (key:"income"|"expense"|"net") => growth.map((g,i)=>`${i===0?"M":"L"} ${x(i)} ${y(Math.max(0,g[key]))}`).join(" ");
                  return (
                    <g>
                      {[0,1,2,3,4].map(i=> <line key={i} x1="40" x2="560" y1={40+i*35} y2={40+i*35} stroke="rgba(120,120,140,0.12)" />)}
                      <path d={line("income")} fill="none" stroke="#7cb59a" strokeWidth="4" strokeLinecap="round" />
                      <path d={line("expense")} fill="none" stroke="#de7a86" strokeWidth="4" strokeLinecap="round" />
                      <path d={line("net")} fill="none" stroke="#b89ac2" strokeWidth="4" strokeLinecap="round" strokeDasharray="8 6" />
                      {growth.map((g,i)=> <text key={g.label} x={x(i)} y="205" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.65">{g.label}</text>)}
                    </g>
                  );
                })()}
              </svg>
              <div className="legend" style={{marginTop:8}}>
                <div className="legend-row"><span className="dot" style={{background:"#7cb59a"}}/>Income</div>
                <div className="legend-row"><span className="dot" style={{background:"#de7a86"}}/>Expense</div>
                <div className="legend-row"><span className="dot" style={{background:"#b89ac2"}}/>Net growth</div>
              </div>
            </div>
          )}
        </GlassCard>

        <GlassCard title="Transactions" subtitle={monthTxs.length ? `${monthTxs.length} records this month` : "No records this month"} className="span-12">
          {monthTxs.length === 0 ? <p className="muted">No transactions yet. Add your first one above.</p> : (
            <ul className="list-clean">
              {monthTxs.map(t => (
                <li key={t.id} className="list-row">
                  <div>
                    <div>{t.title}</div>
                    <div className="muted" style={{fontSize:12}}>{t.type} · {t.account} · {t.category} · {t.date}</div>
                  </div>
                  <div style={{display:"flex", gap:10, alignItems:"center"}}>
                    <span className="mono" style={{color: t.type==="income" ? "var(--success)" : "var(--danger)", fontWeight:700}}>
                      {t.type==="income" ? "+" : "-"}{fmtMoney(t.amount, currency)}
                    </span>
                    <button className="pill ghost small" onClick={()=>{haptic(6); onDelete(t.id);}}>Delete</button>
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
