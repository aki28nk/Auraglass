import { useMemo, useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, todayISO, type AppState, type Tx } from "../../lib/store";
import { localeFor, t } from "../../lib/i18n";

type ChartMode = "graph" | "bars" | "pie";
type NewTx = Omit<Tx, "id" | "date"> & { date?: string };

const PIE_COLORS = ["#8f5fa8", "#d98f83", "#3fa382", "#d6a23f", "#4a7fd0", "#c05a7e", "#5aa8a0", "#9b7bd4"];

function monthLabel(date: Date, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale, { month: "short" }).format(date);
  } catch {
    return date.toLocaleString("en", { month: "short" });
  }
}

export function FinancePage({
  state, onAdd, onDelete,
}: {
  state: AppState;
  onAdd: (tx: NewTx) => void;
  onDelete: (id: string) => void;
}) {
  const lang = state.language;
  const locale = localeFor(lang);
  const currency = state.profile?.currency ?? "INR";
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<Tx["type"]>("expense");
  const [account, setAccount] = useState("");
  const [category, setCategory] = useState("");
  const [chart, setChart] = useState<ChartMode>("graph");
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));

  const monthTxs = useMemo(
    () => state.txs.filter((tx) => tx.date.startsWith(month)),
    [state.txs, month],
  );
  const income = monthTxs.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
  const expense = monthTxs.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
  const balance = income - expense;

  const expenseByCat = useMemo(() => {
    const map = new Map<string, number>();
    monthTxs.filter((tx) => tx.type === "expense").forEach((tx) => {
      const key = tx.category || "Other";
      map.set(key, (map.get(key) ?? 0) + tx.amount);
    });
    return [...map.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [monthTxs]);

  const growth = useMemo(() => {
    const [year, monthNumber] = month.split("-").map(Number);
    const out: Array<{ key: string; label: string; income: number; expense: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(year, (monthNumber - 1) - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const txs = state.txs.filter((tx) => tx.date.startsWith(key));
      const inc = txs.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
      const exp = txs.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
      out.push({ key, label: monthLabel(date, locale), income: inc, expense: exp });
    }
    return out;
  }, [state.txs, month, locale]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!title.trim() || !Number.isFinite(value) || value <= 0) return;
    onAdd({
      title: title.trim(),
      amount: value,
      type,
      account: account.trim() || "Cash",
      category: category.trim() || t(lang, "common.general"),
      date: todayISO(),
    });
    haptic(10);
    setTitle("");
    setAmount("");
  };

  const maxBar = Math.max(income, expense, Math.abs(balance), 1);
  const pieTotal = expenseByCat.reduce((sum, slice) => sum + slice.value, 0);
  const hasGrowthData = growth.some((item) => item.income > 0 || item.expense > 0);

  const graph = (() => {
    const left = 22;
    const right = 578;
    const top = 20;
    const baseline = 190;
    const plotHeight = baseline - top;
    const max = Math.max(...growth.map((g) => Math.max(g.income, g.expense)), 1);
    const x = (index: number) => left + index * ((right - left) / 5);
    const y = (value: number) => baseline - (value / max) * plotHeight;
    const linePath = (key: "income" | "expense") =>
      growth.map((item, index) => `${index === 0 ? "M" : "L"} ${x(index).toFixed(1)} ${y(item[key]).toFixed(1)}`).join(" ");
    const areaPath = (key: "income" | "expense") =>
      `${linePath(key)} L ${x(5).toFixed(1)} ${baseline} L ${x(0).toFixed(1)} ${baseline} Z`;

    return (
      <svg viewBox="0 0 600 230" className="graph-svg" role="img" aria-label={t(lang, "money.graphAria")}>
        <defs>
          <linearGradient id="incomeArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="graph-stop-income" />
            <stop offset="100%" className="graph-stop-fade" />
          </linearGradient>
          <linearGradient id="expenseArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="graph-stop-expense" />
            <stop offset="100%" className="graph-stop-fade" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1={left}
            x2={right}
            y1={top + (plotHeight / 3) * i}
            y2={top + (plotHeight / 3) * i}
            className="graph-grid"
          />
        ))}
        <path d={areaPath("income")} fill="url(#incomeArea)" />
        <path d={areaPath("expense")} fill="url(#expenseArea)" />
        <path d={linePath("income")} className="graph-line income" />
        <path d={linePath("expense")} className="graph-line expense" />
        {growth.map((item, index) => (
          <g key={item.key}>
            <circle cx={x(index)} cy={y(item.income)} r="4" className="graph-dot income" />
            <circle cx={x(index)} cy={y(item.expense)} r="4" className="graph-dot expense" />
            <text x={x(index)} y="216" textAnchor="middle" className="graph-label">{item.label}</text>
          </g>
        ))}
      </svg>
    );
  })();

  const pie = (() => {
    let offset = 0;
    return (
      <div className="pie-viz">
        <svg viewBox="0 0 42 42" className="pie-svg" role="img" aria-label={t(lang, "money.pieAria")}>
          <circle cx="21" cy="21" r="15.915" fill="none" className="pie-track" />
          <g transform="rotate(-90 21 21)">
            {expenseByCat.map((slice, index) => {
              const pct = (slice.value / pieTotal) * 100;
              const dash = Math.max(pct - 0.5, 0.35);
              const circle = (
                <circle
                  key={slice.label}
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="none"
                  stroke={PIE_COLORS[index % PIE_COLORS.length]}
                  strokeWidth="5.6"
                  pathLength={100}
                  strokeDasharray={`${dash} ${100 - dash}`}
                  strokeDashoffset={-offset}
                  className="pie-seg"
                />
              );
              offset += pct;
              return circle;
            })}
          </g>
        </svg>
        <div className="pie-center">
          <span>{t(lang, "money.pieCenter")}</span>
          <strong className="mono">{fmtMoney(expense, currency)}</strong>
        </div>
      </div>
    );
  })();

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "money.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "money.title")}</h1>
          <p className="page-sub">{t(lang, "money.sub")}</p>
        </div>
        <label className="month-field">
          <span className="sr-only">{t(lang, "money.month")}</span>
          <input
            className="input-glass month-picker"
            type="month"
            aria-label={t(lang, "money.month")}
            value={month}
            onChange={(e) => { haptic(4); setMonth(e.target.value); }}
          />
        </label>
      </div>

      <div className="grid-cards">
        <GlassCard title={t(lang, "money.addTitle")} subtitle={t(lang, "money.addSub")} className="span-4">
          <form onSubmit={submit} className="form-stack">
            <input
              className="input-glass"
              placeholder={t(lang, "money.titlePh")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              className="input-glass"
              placeholder={t(lang, "money.amountPh", { currency })}
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <div className="row-2">
              <select
                className="input-glass"
                aria-label={t(lang, "money.addTitle")}
                value={type}
                onChange={(e) => setType(e.target.value as Tx["type"])}
              >
                <option value="expense">{t(lang, "type.expense")}</option>
                <option value="income">{t(lang, "type.income")}</option>
              </select>
              <input
                className="input-glass"
                placeholder={t(lang, "money.accountPh")}
                value={account}
                onChange={(e) => setAccount(e.target.value)}
              />
            </div>
            <input
              className="input-glass"
              placeholder={t(lang, "money.categoryPh")}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <button className="pill primary pressable" type="submit">{t(lang, "money.save")}</button>
          </form>
        </GlassCard>

        <GlassCard
          title={t(lang, "money.analytics")}
          subtitle={t(lang, "money.analyticsSub")}
          className="span-8"
          action={
            <div className="chip-wrap chart-tabs">
              {(["graph", "bars", "pie"] as const).map((mode) => (
                <button
                  key={mode}
                  className={`chip chip-btn ${chart === mode ? "active" : ""}`}
                  aria-pressed={chart === mode}
                  onClick={() => { haptic(5); setChart(mode); }}
                >
                  {t(lang, mode === "graph" ? "chart.graph" : mode === "bars" ? "chart.bars" : "chart.pie")}
                </button>
              ))}
            </div>
          }
        >
          <div className="kpi-row">
            <div>
              <div className="kpi-label">{t(lang, "money.income")}</div>
              <div className="metric-value mono income-text">{fmtMoney(income, currency)}</div>
            </div>
            <div>
              <div className="kpi-label">{t(lang, "money.expense")}</div>
              <div className="metric-value mono expense-text">{fmtMoney(expense, currency)}</div>
            </div>
            <div>
              <div className="kpi-label">{t(lang, "money.balance")}</div>
              <div className="metric-value mono">{fmtMoney(balance, currency)}</div>
            </div>
          </div>

          {chart === "graph" && (
            <div className="chart-panel">
              {!hasGrowthData ? (
                <div className="empty-state"><p>{t(lang, "money.empty")}</p></div>
              ) : (
                <>
                  {graph}
                  <div className="chart-legend">
                    <span className="legend-row"><span className="dot income-dot" />{t(lang, "money.legendIncome")}</span>
                    <span className="legend-row"><span className="dot expense-dot" />{t(lang, "money.legendExpense")}</span>
                  </div>
                </>
              )}
            </div>
          )}

          {chart === "bars" && (
            <div className="chart-panel">
              {monthTxs.length === 0 ? (
                <div className="empty-state"><p>{t(lang, "money.empty")}</p></div>
              ) : (
                <div className="bars" role="img" aria-label={t(lang, "money.barsAria")}>
                  <div className="bar-col">
                    <div className="bar-track">
                      <div className="bar income" style={{ height: `${Math.max(8, (income / maxBar) * 100)}%` }} />
                    </div>
                    <span>{t(lang, "money.income")}</span>
                    <small className="mono">{fmtMoney(income, currency)}</small>
                  </div>
                  <div className="bar-col">
                    <div className="bar-track">
                      <div className="bar expense" style={{ height: `${Math.max(8, (expense / maxBar) * 100)}%` }} />
                    </div>
                    <span>{t(lang, "money.expense")}</span>
                    <small className="mono">{fmtMoney(expense, currency)}</small>
                  </div>
                  <div className="bar-col">
                    <div className="bar-track">
                      <div className="bar net" style={{ height: `${Math.max(8, (Math.abs(balance) / maxBar) * 100)}%` }} />
                    </div>
                    <span>{t(lang, "money.balance")}</span>
                    <small className="mono">{fmtMoney(balance, currency)}</small>
                  </div>
                </div>
              )}
            </div>
          )}

          {chart === "pie" && (
            <div className="chart-panel">
              {expenseByCat.length === 0 ? (
                <div className="empty-state"><p>{t(lang, "money.emptyPie")}</p></div>
              ) : (
                <div className="pie-layout">
                  {pie}
                  <div className="legend">
                    {expenseByCat.map((slice, index) => (
                      <div key={slice.label} className="legend-row pie-legend-row">
                        <span className="dot" style={{ background: PIE_COLORS[index % PIE_COLORS.length] }} />
                        <span className="legend-name">{slice.label}</span>
                        <span className="mono muted">{fmtMoney(slice.value, currency)}</span>
                        <span className="mono legend-pct">{((slice.value / pieTotal) * 100).toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </GlassCard>

        <GlassCard
          title={t(lang, "money.txsTitle")}
          subtitle={monthTxs.length ? t(lang, "money.txsSub", { n: monthTxs.length }) : t(lang, "money.txsEmpty")}
          className="span-12"
        >
          {monthTxs.length === 0 ? (
            <p className="muted">{t(lang, "money.txsEmptyHint")}</p>
          ) : (
            <ul className="list-clean">
              {monthTxs.map((tx) => (
                <li key={tx.id} className="list-row">
                  <div style={{ minWidth: 0 }}>
                    <div className="tx-title">{tx.title}</div>
                    <div className="muted tx-meta">
                      {t(lang, tx.type === "income" ? "type.income" : "type.expense")} · {tx.account} · {tx.category} · {tx.date}
                    </div>
                  </div>
                  <div className="tx-actions">
                    <span className={`mono tx-amount ${tx.type === "income" ? "income-text" : "expense-text"}`}>
                      {tx.type === "income" ? "+" : "-"}{fmtMoney(tx.amount, currency)}
                    </span>
                    <button className="pill ghost small" onClick={() => { haptic(6); onDelete(tx.id); }}>
                      {t(lang, "common.delete")}
                    </button>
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
