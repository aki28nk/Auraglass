import { GlassCard } from "../ui/GlassCard";
import { HumationAvatar } from "../ui/HumationAvatar";
import {
  APP_VERSION, DEFAULT_HUMATION, fmtMoney, haptic, normalizeHumation,
  type AppState, type NavKey, type Profile,
} from "../../lib/store";
import { t } from "../../lib/i18n";

type ProfilePatch = Partial<Pick<Profile, "name" | "focus" | "role" | "bio" | "currency" | "humation">>;

export function ProfilePage({ state, onUpdateProfile, onNavigate }: {
  state: AppState;
  onUpdateProfile: (p: ProfilePatch) => void;
  onNavigate: (k: NavKey) => void;
}) {
  const lang = state.language;
  const p = state.profile!;
  const currency = p.currency;
  const humation = normalizeHumation({ ...(p.humation || DEFAULT_HUMATION), active: true });
  const done = state.tasks.filter((task) => task.done).length;
  const income = state.txs.filter((tx) => tx.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = state.txs.filter((tx) => tx.type === "expense").reduce((a, b) => a + b.amount, 0);

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "profile.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "profile.title")}</h1>
          <p className="page-sub">{t(lang, "profile.sub")}</p>
        </div>
        <div className="page-actions">
          <button className="pill ghost" type="button" onClick={() => { haptic(6); onNavigate("avatar"); }}>
            {t(lang, "nav.avatar")}
          </button>
          <button className="pill ghost" type="button" onClick={() => { haptic(6); onNavigate("settings"); }}>
            {t(lang, "nav.settings")}
          </button>
        </div>
      </div>

      <div className="grid-cards">
        <GlassCard className="span-4 profile-hero">
          <HumationAvatar config={humation} size={150} className="profile-doodle" />
          <h2 className="profile-name">{p.name}</h2>
          {p.role ? <p className="muted profile-role">{p.role}</p> : null}
          <p className="muted profile-bio">{p.bio || t(lang, "profile.bioEmpty")}</p>
          <div className="profile-stats">
            <div><strong className="mono">{state.tasks.length}</strong><span>{t(lang, "profile.statsTasks")}</span></div>
            <div><strong className="mono">{done}</strong><span>{t(lang, "profile.statsDone")}</span></div>
            <div><strong className="mono">{state.notes.length}</strong><span>{t(lang, "profile.statsNotes")}</span></div>
          </div>
        </GlassCard>

        <GlassCard title={t(lang, "profile.editTitle")} subtitle={t(lang, "profile.editSub")} className="span-8">
          <label className="field">
            <span>{t(lang, "profile.name")}</span>
            <input className="input-glass" value={p.name} onChange={(e) => onUpdateProfile({ name: e.target.value })}  />
          </label>
          <label className="field">
            <span>{t(lang, "profile.role")}</span>
            <input className="input-glass" value={p.role} onChange={(e) => onUpdateProfile({ role: e.target.value })} placeholder={t(lang, "profile.rolePh")} maxLength={40} />
          </label>
          <label className="field">
            <span>{t(lang, "profile.focus")}</span>
            <input className="input-glass" value={p.focus} onChange={(e) => onUpdateProfile({ focus: e.target.value })} placeholder={t(lang, "profile.focus")} maxLength={80} />
          </label>
          <label className="field">
            <span>{t(lang, "profile.bio")}</span>
            <textarea className="input-glass textarea" value={p.bio} onChange={(e) => onUpdateProfile({ bio: e.target.value })} placeholder={t(lang, "profile.bioPh")} maxLength={160} />
          </label>
          <p className="muted small"></p>
        </GlassCard>

        <GlassCard title={t(lang, "profile.snapshot")} subtitle={t(lang, "profile.snapshotSub")} className="span-12">
          <div className="setting-row"><span>{t(lang, "money.income")}</span><span className="mono income">{fmtMoney(income, currency)}</span></div>
          <div className="setting-row"><span>{t(lang, "money.expense")}</span><span className="mono expense">{fmtMoney(expense, currency)}</span></div>
          <div className="setting-row"><span>{t(lang, "profile.balance")}</span><span className="mono">{fmtMoney(income - expense, currency)}</span></div>
          <div className="setting-row"><span>{t(lang, "profile.appVersion")}</span><span className="mono">v{APP_VERSION}</span></div>
        </GlassCard>
      </div>
    </div>
  );
}
