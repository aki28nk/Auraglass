import { GlassCard } from "../ui/GlassCard";
export function FinancePage() {
  return (
    <div className="page-stack">
      <div className="page-header"><div><h1 className="page-title">Money & Accounting</h1><p className="page-sub">Integer-minor-unit ledger with budgets, goals, and insights.</p></div><button className="pill primary">Add Transaction</button></div>
      <div className="grid-cards">
        <GlassCard title="Accounts" subtitle="Balances" className="span-4">
          <ul className="list-clean">
            <li className="list-row"><span>Cash</span><span className="mono">$476.00</span></li>
            <li className="list-row"><span>Bank</span><span className="mono">$2,000.00</span></li>
          </ul>
        </GlassCard>
        <GlassCard title="Monthly Cashflow" subtitle="Income vs expense" className="span-8">
          <div className="bars">
            <div className="bar-col"><div className="bar income" style={{height:"80%"}} /><span>Income</span></div>
            <div className="bar-col"><div className="bar expense" style={{height:"20%"}} /><span>Expense</span></div>
            <div className="bar-col"><div className="bar net" style={{height:"65%"}} /><span>Net</span></div>
          </div>
        </GlassCard>
        <GlassCard title="Recent Transactions" subtitle="Ledger" className="span-12">
          <ul className="list-clean">
            <li className="list-row"><div><div>Cafe</div><div className="muted" style={{fontSize:12}}>Expense · Cash · Food</div></div><span className="mono">-$24.00</span></li>
            <li className="list-row"><div><div>Acme Inc</div><div className="muted" style={{fontSize:12}}>Income · Bank · Salary</div></div><span className="mono">+$1,500.00</span></li>
          </ul>
        </GlassCard>
      </div>
    </div>
  );
}
