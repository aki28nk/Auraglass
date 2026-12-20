import { GlassCard } from "../ui/GlassCard";
import { fmtMoney, haptic, type AppState, type NavKey } from "../../lib/store";
import { localeFor, t, type TranslationKey } from "../../lib/i18n";

function localISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function DashboardPage({ state, onNavigate, onSelectDay }: {
  state: AppState;
  onNavigate: (k: NavKey) => void;
  onSelectDay: (d: number) => void;
}) {
  const lang = state.language;
  const locale = localeFor(lang);
  const currency = state.profile?.currency ?? "INR";
  const openTasks = state.tasks.filter((task) => !task.done);
  const doneTasks = state.tasks.filter((task) => task.done);
  const income = state.txs.filter((tx) => tx.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = state.txs.filter((tx) => tx.type === "expense").reduce((a, b) => a + b.amount, 0);
  const openLedger = state.ledger.filter((entry) => entry.status !== "settled");
  const toReceive = openLedger.filter((entry) => entry.type === "receivable").reduce((a, b) => a + b.amount, 0);
  const toPay = openLedger.filter((entry) => entry.type === "payable").reduce((a, b) => a + b.amount, 0);
  const recentNote = [...state.notes].sort((a, b) => (
    b.pinned === a.pinned ? b.updatedAt.localeCompare(a.updatedAt) : (b.pinned ? 1 : -1)
  ))[0];
  const mins = Math.floor(state.timer.secondsLeft / 60).toString().padStart(2, "0");
  const secs = (state.timer.secondsLeft % 60).toString().padStart(2, "0");

  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const weekDays: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    weekDays.push(d);
  }

  const activity = weekDays.map((d) => {
    const key = localISO(d);
    const tasks = state.tasks.filter((task) => (task.createdAt || "").slice(0, 10) === key).length;
    const txs = state.txs.filter((tx) => tx.date === key).length;
    const notes = state.notes.filter((note) => note.updatedAt.slice(0, 10) === key).length;
    return { key, label: d.toLocaleDateString(locale, { weekday: "short" }).slice(0, 2), count: tasks + txs + notes };
  });
  const maxActivity = Math.max(...activity.map((a) => a.count), 1);
  const totalActivity = activity.reduce((a, b) => a + b.count, 0);
  const completion = state.tasks.length ? Math.round((doneTasks.length / state.tasks.length) * 100) : 0;
  const priorityRank = { High: 0, Medium: 1, Low: 2 } as const;
  const nextUp = [...openTasks].sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]).slice(0, 3);
  const priorityKey = (p: "Low" | "Medium" | "High"): TranslationKey =>
    p === "High" ? "common.priority.high" : p === "Medium" ? "common.priority.medium" : "common.priority.low";

  const coffeeMode = (state.profile?.name || "").trim().toLowerCase() === "filter coffee";

  return (
    <div className="page-stack">
      <div className="page-header hero-header">
        <div>
          <p className="eyebrow">{t(lang, "dash.eyebrow")}</p>
          {coffeeMode ? (
            <>
              <h1 className="page-title">{t(lang, "dash.coffeeHello")}</h1>
              <p className="page-sub">{t(lang, "dash.coffeeSub")}</p>
            </>
          ) : (
            <>
              <h1 className="page-title">{t(lang, "dash.hello", { name: state.profile?.name || "there" })}</h1>
              <p className="page-sub">
                {state.profile?.focus ? `${state.profile.focus} · ` : ""}{t(lang, "dash.sub")}
              </p>
            </>
          )}
          <div className="date-strip">
            {weekDays.map((d) => {
              const active = state.selectedDay === d.getDate();
              return (
                <button
                  key={localISO(d)}
                  className={`date-pill bump-3d ${active ? "active" : ""}`}
                  onClick={() => { haptic(6); onSelectDay(d.getDate()); }}
                  aria-pressed={active}
                >
                  <span>{d.toLocaleDateString(locale, { weekday: "short" })}</span>
                  <strong>{d.getDate()}</strong>
                </button>
              );
            })}
          </div>
        </div>
        <button className="pill primary bump-3d" onClick={() => { haptic(10); onNavigate("tasks"); }}>
          + {t(lang, "dash.quickAdd")}
        </button>
      </div>

      <div className="grid-cards">
        <GlassCard
          title={t(lang, "dash.weekTitle")}
          subtitle={t(lang, "dash.weekSub")}
          className="span-8"
          action={<span className="badge">{t(lang, "dash.actions", { n: totalActivity })}</span>}
        >
          {totalActivity === 0 ? (
            <div className="empty-state">
              <p>{t(lang, "dash.noActivity")}</p>
              <button className="pill ghost" onClick={() => { haptic(6); onNavigate("tasks"); }}>
                {t(lang, "dash.addFirstTask")}
              </button>
            </div>
          ) : (
            <div className="momentum-chart" aria-label={t(lang, "dash.weekTitle")}>
              {activity.map((a) => (
                <div key={a.key} className="momentum-col" title={`${a.label}: ${a.count}`}>
                  <div className="momentum-bar glow-bar" style={{ height: `${Math.max(10, (a.count / maxActivity) * 100)}%` }} />
                  <span>{a.label}</span>
                  <small className="mono">{a.count}</small>
                </div>
              ))}
            </div>
          )}
          {state.tasks.length > 0 && (
            <div className="activity-progress">
              <div className="activity-progress-top">
                <span>{t(lang, "dash.taskCompletion")}</span>
                <strong className="mono">{doneTasks.length}/{state.tasks.length} · {completion}%</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill glow-fill" style={{ width: `${completion}%` }} />
              </div>
            </div>
          )}
        </GlassCard>

        <GlassCard
          title={t(lang, "dash.focusTitle")}
          subtitle={t(lang, "dash.focusSub", { open: openTasks.length, done: doneTasks.length })}
          className="span-4"
          action={<span className="badge">{t(lang, "tasks.title")}</span>}
        >
          {nextUp.length === 0 ? (
            <p className="muted">{t(lang, "dash.noOpen")}</p>
          ) : (
            <ul className="list-clean">
              {nextUp.map((task) => (
                <li key={task.id} className="list-row">
                  <span>{task.title}</span>
                  <span className={`badge ${task.priority === "High" ? "warn" : ""}`}>
                    {t(lang, priorityKey(task.priority))}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <button className="pill ghost" style={{ marginTop: 12 }} onClick={() => { haptic(6); onNavigate("tasks"); }}>
            {t(lang, "dash.openTasks")}
          </button>
        </GlassCard>

        <GlassCard
          title={t(lang, "dash.moneyTitle")}
          subtitle={t(lang, "dash.moneySub")}
          className="span-4"
          action={<span className="badge">{t(lang, "nav.money")}</span>}
        >
          <div className="kpi-row">
            <div>
              <div className="kpi-label">{t(lang, "dash.income")}</div>
              <div className="metric-value mono income-text">{fmtMoney(income, currency)}</div>
            </div>
            <div>
              <div className="kpi-label">{t(lang, "dash.expense")}</div>
              <div className="metric-value mono expense-text">{fmtMoney(expense, currency)}</div>
            </div>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill glow-fill"
              style={{ width: `${income > 0 ? Math.min(100, (expense / income) * 100) : (expense > 0 ? 100 : 0)}%` }}
            />
          </div>
          <div className="dash-line">
            <span className="muted">{t(lang, "dash.balance")}</span>
            <span className="mono">{fmtMoney(income - expense, currency)}</span>
          </div>
          <div className="dash-line">
            <span className="muted">{t(lang, "dash.netPosition")}</span>
            <span className="mono">{fmtMoney(toReceive - toPay, currency)}</span>
          </div>
          <p className="muted" style={{ fontSize: 12, margin: "8px 0 0" }}>
            {t(lang, "dash.toReceive")} {fmtMoney(toReceive, currency)} · {t(lang, "dash.toPay")} {fmtMoney(toPay, currency)}
          </p>
        </GlassCard>

        <GlassCard
          title={t(lang, "dash.timerTitle")}
          subtitle={t(lang, "time.session")}
          className="span-4"
          action={<span className="badge">{t(lang, state.timer.running ? "dash.running" : "dash.paused")}</span>}
        >
          <div className="kpi mono timer-digits" style={{ fontSize: 42 }}>{mins}:{secs}</div>
          <p className="muted">{t(lang, state.timer.running ? "dash.timerRunning" : "dash.timerPaused")}</p>
          <button className="pill ghost" style={{ marginTop: 12 }} onClick={() => { haptic(6); onNavigate("time"); }}>
            {t(lang, "dash.openTimer")}
          </button>
        </GlassCard>

        <GlassCard
          title={t(lang, "dash.recentNote")}
          subtitle={recentNote ? t(lang, "dash.latestNote") : t(lang, "dash.noNotes")}
          className="span-4"
          action={
            <button className="pill ghost small" onClick={() => { haptic(6); onNavigate("notes"); }}>
              {t(lang, "common.open")}
            </button>
          }
        >
          {recentNote ? (
            <p style={{ margin: 0, lineHeight: 1.65 }}>
              <strong>{recentNote.title}</strong><br />
              <span className="muted">
                {recentNote.body.slice(0, 160) || t(lang, "common.emptyNote")}
                {recentNote.body.length > 160 ? "…" : ""}
              </span>
            </p>
          ) : (
            <p className="muted">{t(lang, "dash.createNote")}</p>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
