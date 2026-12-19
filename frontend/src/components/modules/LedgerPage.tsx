import { useMemo, useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, type AppState, type LedgerEntry } from "../../lib/store";
import { t, type TranslationKey } from "../../lib/i18n";

const STATUS_KEYS: Record<LedgerEntry["status"], TranslationKey> = {
  awaiting: "status.awaiting",
  payment_requested: "status.payment_requested",
  settled: "status.settled",
};

function sortEntries(entries: LedgerEntry[]) {
  return [...entries].sort((a, b) => {
    const aOpen = a.status === "settled" ? 1 : 0;
    const bOpen = b.status === "settled" ? 1 : 0;
    if (aOpen !== bOpen) return aOpen - bOpen;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function LedgerPage({
  state, onAdd, onStatus, onDelete, onNet,
}: {
  state: AppState;
  onAdd: (person: string, type: LedgerEntry["type"], amount: number, note: string) => void;
  onStatus: (id: string, status: LedgerEntry["status"]) => void;
  onDelete: (id: string) => void;
  onNet: (person: string) => void;
}) {
  const lang = state.language;
  const currency = state.profile?.currency ?? "INR";
  const [person, setPerson] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [type, setType] = useState<LedgerEntry["type"]>("receivable");
  const [message, setMessage] = useState("");

  const open = useMemo(() => state.ledger.filter((entry) => entry.status !== "settled"), [state.ledger]);
  const receivableTotal = open.filter((entry) => entry.type === "receivable").reduce((sum, entry) => sum + entry.amount, 0);
  const payableTotal = open.filter((entry) => entry.type === "payable").reduce((sum, entry) => sum + entry.amount, 0);
  const net = receivableTotal - payableTotal;

  const receivables = useMemo(() => sortEntries(state.ledger.filter((entry) => entry.type === "receivable")), [state.ledger]);
  const payables = useMemo(() => sortEntries(state.ledger.filter((entry) => entry.type === "payable")), [state.ledger]);

  const netOffPeople = useMemo(() => {
    const map = new Map<string, { name: string; hasReceive: boolean; hasPay: boolean }>();
    open.forEach((entry) => {
      const key = entry.person.trim().toLowerCase();
      const current = map.get(key) || { name: entry.person.trim(), hasReceive: false, hasPay: false };
      if (entry.type === "receivable") current.hasReceive = true;
      else current.hasPay = true;
      map.set(key, current);
    });
    return [...map.values()].filter((item) => item.hasReceive && item.hasPay);
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!person.trim() || !Number.isFinite(value) || value <= 0) return;
    onAdd(person.trim(), type, value, note.trim());
    haptic(10);
    setPerson("");
    setAmount("");
    setNote("");
    setMessage("");
  };

  const netOff = (displayName: string) => {
    const key = displayName.trim().toLowerCase();
    const entries = open.filter((entry) => entry.person.trim().toLowerCase() === key);
    const receive = entries.filter((entry) => entry.type === "receivable").reduce((sum, entry) => sum + entry.amount, 0);
    const pay = entries.filter((entry) => entry.type === "payable").reduce((sum, entry) => sum + entry.amount, 0);
    const difference = Math.round((receive - pay) * 100) / 100;
    onNet(displayName);
    haptic(10);
    if (Math.abs(difference) < 0.005) {
      setMessage(t(lang, "ledger.cleared", { person: displayName }));
    } else {
      setMessage(t(lang, "ledger.netted", {
        person: displayName,
        direction: t(lang, difference > 0 ? "ledger.typeReceivable" : "ledger.typePayable"),
        amount: fmtMoney(Math.abs(difference), currency),
      }));
    }
  };

  const renderEntry = (entry: LedgerEntry) => (
    <li key={entry.id} className={`list-row ledger-row ${entry.status === "settled" ? "is-settled" : ""}`}>
      <div className="ledger-main">
        <div className="ledger-head">
          <strong>{entry.person}</strong>
          <span className={`badge status-${entry.status}`}>{t(lang, STATUS_KEYS[entry.status])}</span>
        </div>
        {entry.note ? <div className="muted ledger-note">{entry.note}</div> : null}
        <div className="muted ledger-date">{entry.createdAt.slice(0, 10)}</div>
      </div>
      <div className="ledger-side">
        <span className="mono ledger-amount">{fmtMoney(entry.amount, currency)}</span>
        <div className="ledger-actions">
          {entry.status === "awaiting" && (
            <button className="pill ghost small" onClick={() => { haptic(6); onStatus(entry.id, "payment_requested"); }}>
              {t(lang, "ledger.request")}
            </button>
          )}
          {entry.status !== "settled" && (
            <button className="pill ghost small" onClick={() => { haptic(8); onStatus(entry.id, "settled"); }}>
              {t(lang, "ledger.settle")}
            </button>
          )}
          <button className="pill ghost small" onClick={() => { haptic(6); onDelete(entry.id); }}>
            {t(lang, "common.delete")}
          </button>
        </div>
      </div>
    </li>
  );

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "ledger.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "ledger.title")}</h1>
          <p className="page-sub">{t(lang, "ledger.sub")}</p>
        </div>
      </div>

      <div className="grid-cards">
        <GlassCard title={t(lang, "ledger.addTitle")} subtitle={t(lang, "ledger.addSub")} className="span-4">
          <form onSubmit={submit} className="form-stack">
            <input
              className="input-glass"
              placeholder={t(lang, "ledger.personPh")}
              value={person}
              onChange={(e) => setPerson(e.target.value)}
            />
            <input
              className="input-glass"
              placeholder={t(lang, "ledger.amountPh")}
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <div className="chip-wrap">
              {(["receivable", "payable"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`chip chip-btn ${type === option ? "active" : ""}`}
                  aria-pressed={type === option}
                  onClick={() => { haptic(5); setType(option); }}
                >
                  {t(lang, option === "receivable" ? "ledger.typeReceivable" : "ledger.typePayable")}
                </button>
              ))}
            </div>
            <input
              className="input-glass"
              placeholder={t(lang, "ledger.notePh")}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button className="pill primary pressable" type="submit">{t(lang, "ledger.add")}</button>
          </form>
        </GlassCard>

        <GlassCard
          title={t(lang, "ledger.positionTitle")}
          subtitle={t(lang, "ledger.positionSub")}
          className="span-8"
          action={<span className="badge">{t(lang, "ledger.net")}: {fmtMoney(net, currency)}</span>}
        >
          <div className="kpi-row ledger-kpis">
            <div className="ledger-kpi">
              <div className="kpi-label">{t(lang, "ledger.toReceive")}</div>
              <div className="metric-value mono income-text">{fmtMoney(receivableTotal, currency)}</div>
            </div>
            <div className="ledger-kpi">
              <div className="kpi-label">{t(lang, "ledger.toPay")}</div>
              <div className="metric-value mono expense-text">{fmtMoney(payableTotal, currency)}</div>
            </div>
            <div className="ledger-kpi">
              <div className="kpi-label">{t(lang, "ledger.net")}</div>
              <div className="metric-value mono">{fmtMoney(net, currency)}</div>
            </div>
          </div>
          {netOffPeople.length > 0 && (
            <div className="netoff-row">
              {netOffPeople.map((item) => (
                <button
                  key={item.name}
                  className="pill ghost small"
                  onClick={() => netOff(item.name)}
                >
                  {t(lang, "ledger.netOff")} · {item.name}
                </button>
              ))}
            </div>
          )}
          {message ? <div className="notice" role="status">{message}</div> : null}
        </GlassCard>

        <GlassCard
          title={t(lang, "ledger.receivableTitle")}
          subtitle={t(lang, "ledger.receivableSub")}
          className="span-6"
          action={<span className="badge income-badge">{fmtMoney(receivableTotal, currency)}</span>}
        >
          {receivables.length === 0 ? (
            <p className="muted">{t(lang, "ledger.emptyReceivable")}</p>
          ) : (
            <ul className="list-clean">{receivables.map(renderEntry)}</ul>
          )}
        </GlassCard>

        <GlassCard
          title={t(lang, "ledger.payableTitle")}
          subtitle={t(lang, "ledger.payableSub")}
          className="span-6"
          action={<span className="badge warn">{fmtMoney(payableTotal, currency)}</span>}
        >
          {payables.length === 0 ? (
            <p className="muted">{t(lang, "ledger.emptyPayable")}</p>
          ) : (
            <ul className="list-clean">{payables.map(renderEntry)}</ul>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
