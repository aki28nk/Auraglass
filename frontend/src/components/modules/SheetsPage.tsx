import { useMemo, useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, type AppState, type Bill } from "../../lib/store";
import { t, type TranslationKey } from "../../lib/i18n";

const FREQ_KEYS: Record<Bill["frequency"], TranslationKey> = {
  monthly: "freq.monthly",
  weekly: "freq.weekly",
  yearly: "freq.yearly",
};

export function SheetsPage({
  state, onAddRow, onDeleteRow, onAddBill, onToggleBillPaid, onDeleteBill,
}: {
  state: AppState;
  onAddRow: (category: string, planned: number, actual: number) => void;
  onDeleteRow: (id: string) => void;
  onAddBill: (name: string, amount: number, dueDay: number, frequency: Bill["frequency"]) => void;
  onToggleBillPaid: (id: string) => void;
  onDeleteBill: (id: string) => void;
}) {
  const lang = state.language;
  const currency = state.profile?.currency ?? "INR";
  const [billName, setBillName] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [billDueDay, setBillDueDay] = useState("1");
  const [billFrequency, setBillFrequency] = useState<Bill["frequency"]>("monthly");
  const [category, setCategory] = useState("");
  const [planned, setPlanned] = useState("");
  const [actual, setActual] = useState("");

  const rows = state.sheetRows;
  const bills = state.bills;
  const totalBills = useMemo(() => bills.reduce((sum, bill) => sum + bill.amount, 0), [bills]);
  const totals = useMemo(() => ({
    planned: rows.reduce((sum, row) => sum + row.planned, 0),
    actual: rows.reduce((sum, row) => sum + row.actual, 0),
  }), [rows]);

  const addBill = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(billAmount);
    if (!billName.trim() || !Number.isFinite(value) || value <= 0) return;
    const due = Math.min(31, Math.max(1, Math.round(Number(billDueDay) || 1)));
    onAddBill(billName.trim(), value, due, billFrequency);
    haptic(10);
    setBillName("");
    setBillAmount("");
    setBillDueDay("1");
    setBillFrequency("monthly");
  };

  const addRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim()) return;
    onAddRow(category.trim(), Number(planned) || 0, Number(actual) || 0);
    haptic(10);
    setCategory("");
    setPlanned("");
    setActual("");
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "budget.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "budget.title")}</h1>
          <p className="page-sub">{t(lang, "budget.sub")}</p>
        </div>
      </div>

      <div className="grid-cards">
        <GlassCard
          title={t(lang, "bills.title")}
          subtitle={t(lang, "bills.sub")}
          className="span-12"
          action={<span className="badge">{t(lang, "bills.total")}: {fmtMoney(totalBills, currency)}</span>}
        >
          <div className="split-panel">
            <form onSubmit={addBill} className="form-stack panel-form">
              <input
                className="input-glass"
                placeholder={t(lang, "bills.namePh")}
                value={billName}
                onChange={(e) => setBillName(e.target.value)}
              />
              <div className="row-2">
                <input
                  className="input-glass"
                  placeholder={t(lang, "bills.amountPh")}
                  type="number"
                  min="0"
                  step="0.01"
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                />
                <input
                  className="input-glass"
                  placeholder={t(lang, "bills.dueDay")}
                  aria-label={t(lang, "bills.dueDay")}
                  type="number"
                  min="1"
                  max="31"
                  value={billDueDay}
                  onChange={(e) => setBillDueDay(e.target.value)}
                />
              </div>
              <select
                className="input-glass"
                aria-label={t(lang, "bills.freq")}
                value={billFrequency}
                onChange={(e) => setBillFrequency(e.target.value as Bill["frequency"])}
              >
                {(["monthly", "weekly", "yearly"] as const).map((freq) => (
                  <option key={freq} value={freq}>{t(lang, FREQ_KEYS[freq])}</option>
                ))}
              </select>
              <button className="pill primary pressable" type="submit">{t(lang, "bills.add")}</button>
            </form>

            <div className="panel-list">
              {bills.length === 0 ? (
                <p className="muted">{t(lang, "bills.empty")}</p>
              ) : (
                <ul className="list-clean">
                  {bills.map((bill) => {
                    const meta = [
                      t(lang, FREQ_KEYS[bill.frequency]),
                      t(lang, "bills.dueDayLabel", { day: bill.dueDay }),
                      ...(bill.paid ? [t(lang, "bills.paid")] : []),
                    ].join(" · ");
                    return (
                      <li key={bill.id} className={`list-row bill-row ${bill.paid ? "is-paid" : ""}`}>
                        <label className="task-check bill-check">
                          <input
                            type="checkbox"
                            checked={bill.paid}
                            onChange={() => { haptic(8); onToggleBillPaid(bill.id); }}
                          />
                          <span>
                            <strong>{bill.name}</strong>
                            <span className="muted bill-meta">{meta}</span>
                          </span>
                        </label>
                        <div className="bill-side">
                          <span className="mono bill-amount">{fmtMoney(bill.amount, currency)}</span>
                          <button
                            className="pill ghost small"
                            onClick={() => { haptic(6); onDeleteBill(bill.id); }}
                          >
                            {t(lang, "common.delete")}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </GlassCard>

        <GlassCard
          title={t(lang, "budget.planTitle")}
          subtitle={t(lang, "budget.planSub")}
          className="span-12"
          action={<span className="badge">{t(lang, "budget.totalActual")}: {fmtMoney(totals.actual, currency)}</span>}
        >
          <div className="split-panel">
            <form onSubmit={addRow} className="form-stack panel-form">
              <input
                className="input-glass"
                placeholder={t(lang, "budget.categoryPh")}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <div className="row-2">
                <input
                  className="input-glass"
                  placeholder={t(lang, "budget.plannedPh")}
                  type="number"
                  min="0"
                  value={planned}
                  onChange={(e) => setPlanned(e.target.value)}
                />
                <input
                  className="input-glass"
                  placeholder={t(lang, "budget.actualPh")}
                  type="number"
                  min="0"
                  value={actual}
                  onChange={(e) => setActual(e.target.value)}
                />
              </div>
              <button className="pill primary pressable" type="submit">{t(lang, "budget.addRow")}</button>
            </form>

            <div className="panel-list">
              <div className="budget-table">
                <div className="budget-row budget-headrow">
                  <span>{t(lang, "budget.colCategory")}</span>
                  <span>{t(lang, "budget.colPlanned")}</span>
                  <span>{t(lang, "budget.colActual")}</span>
                  <span>{t(lang, "budget.colDiff")}</span>
                </div>
                {rows.length === 0 ? (
                  <p className="muted">{t(lang, "budget.empty")}</p>
                ) : rows.map((row) => {
                  const diff = row.planned - row.actual;
                  return (
                    <div key={row.id} className="budget-row">
                      <span className="budget-cat">
                        {row.category}
                        <button
                          className="link-btn"
                          onClick={() => { haptic(6); onDeleteRow(row.id); }}
                        >
                          {t(lang, "common.remove")}
                        </button>
                      </span>
                      <span className="mono">{fmtMoney(row.planned, currency)}</span>
                      <span className="mono">{fmtMoney(row.actual, currency)}</span>
                      <span className={`mono ${diff >= 0 ? "income-text" : "expense-text"}`}>
                        {fmtMoney(diff, currency)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="totals-row">
                <span>{t(lang, "budget.totalPlanned")}: <strong className="mono">{fmtMoney(totals.planned, currency)}</strong></span>
                <span>{t(lang, "budget.totalActual")}: <strong className="mono">{fmtMoney(totals.actual, currency)}</strong></span>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
