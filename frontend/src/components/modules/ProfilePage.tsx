import { GlassCard } from "../ui/GlassCard";
import { APP_VERSION, fmtMoney, haptic, type AppState, type NavKey } from "../../lib/store";
import { t } from "../../lib/i18n";

export function ProfilePage({ state, onUpdateProfile, onNavigate }: {
  state: AppState;
  onUpdateProfile: (p: { name?: string; focus?: string; role?: string; bio?: string; currency?: "INR" | "USD" }) => void;
  onNavigate: (k: NavKey) => void;
}) {
  const lang = state.language;
  const p = state.profile!;
  const currency = p.currency;
  const done = state.tasks.filter((task) => task.done).length;
  const income = state.txs.filter((tx) => tx.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = state.txs.filter((tx) => tx.type === "expense").reduce((a, b) => a + b.amount, 0);
  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "profile.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "profile.title")}</h1>
          <p className="page-sub">{t(lang, "profile.sub")}</p>
        </div>
      </div>
      <div className="grid-cards">
        <GlassCard className="span-4 profile-hero">
          <div className="profile-avatar">{p.name.slice(0, 1).toUpperCase() || "A"}</div>
          <h2 style={{ margin: "14px 0 4px", textAlign: "center" }}>{p.name}</h2>
          {p.role ? <p className="muted" style={{ textAlign: "center", margin: 0 }}>{p.role}</p> : null}
          <p className="muted" style={{ textAlign: "center", marginTop: 10, fontSize: 13 }}>
            {p.bio || t(lang, "profile.bioEmpty")}
          </p>
          <div className="profile-stats">
            <div><strong className="mono">{state.tasks.length}</strong><span>{t(lang, "profile.statsTasks")}</span></div>
            <div><strong className="mono">{done}</strong><span>{t(lang, "profile.statsDone")}</span></div>
            <div><strong className="mono">{state.notes.length}</strong><span>{t(lang, "profile.statsNotes")}</span></div>
          </div>
        </GlassCard>
        <GlassCard title={t(lang, "profile.editTitle")} subtitle={t(lang, "profile.editSub")} className="span-8">
          <div className="form-stack">
            <label className="field">
              <span>{t(lang, "profile.name")}</span>
              <input
                className="input-glass"
                value={p.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
              />
            </label>
            <div className="row-2">
              <label className="field">
                <span>{t(lang, "profile.role")}</span>
                <input
                  className="input-glass"
                  placeholder={t(lang, "profile.rolePh")}
                  value={p.role}
                  onChange={(e) => onUpdateProfile({ role: e.target.value })}
                />
              </label>
              <label className="field">
                <span>{t(lang, "profile.focus")}</span>
                <input
                  className="input-glass"
                  value={p.focus}
                  onChange={(e) => onUpdateProfile({ focus: e.target.value })}
                />
              </label>
            </div>
            <label className="field">
              <span>{t(lang, "profile.bio")}</span>
              <textarea
                className="input-glass textarea"
                style={{ minHeight: 100 }}
                placeholder={t(lang, "profile.bioPh")}
                value={p.bio}
                onChange={(e) => onUpdateProfile({ bio: e.target.value })}
              />
            </label>
            <div className="field">
              <span>{t(lang, "profile.currency")}</span>
              <div className="chip-wrap">
                {(["INR", "USD"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={`chip chip-btn ${p.currency === code ? "active" : ""}`}
                    onClick={() => { haptic(6); onUpdateProfile({ currency: code }); }}
                  >
                    {t(lang, code === "INR" ? "common.currency.inr" : "common.currency.usd")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>
        <GlassCard title={t(lang, "profile.snapshot")} subtitle={t(lang, "profile.snapshotSub")} className="span-12">
          <div className="mini-stats">
            <button className="mini-stat pressable" onClick={() => { haptic(5); onNavigate("finance"); }}>
              <div className="kpi-label">{t(lang, "profile.balance")}</div>
              <div className="metric-value mono" style={{ fontSize: 22 }}>{fmtMoney(income - expense, currency)}</div>
            </button>
            <button className="mini-stat pressable" onClick={() => { haptic(5); onNavigate("tasks"); }}>
              <div className="kpi-label">{t(lang, "profile.openTasks")}</div>
              <div className="metric-value mono" style={{ fontSize: 22 }}>{state.tasks.filter((task) => !task.done).length}</div>
            </button>
            <button className="mini-stat pressable" onClick={() => { haptic(5); onNavigate("settings"); }}>
              <div className="kpi-label">{t(lang, "profile.appVersion")}</div>
              <div className="metric-value mono" style={{ fontSize: 22 }}>v{APP_VERSION}</div>
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
