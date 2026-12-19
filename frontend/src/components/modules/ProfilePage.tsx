import { Shuffle, RotateCcw, Check } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";
import { Avatar } from "@humation/react";
import { humation1 } from "@humation/assets-humation-1";
import { HumationAvatar, HUMATION_HEADS, HUMATION_BODIES, HUMATION_BOTTOMS, HUMATION_ITEMS, HUMATION_GLASSES } from "../ui/HumationAvatar";
import {
  APP_VERSION, DEFAULT_HUMATION, fmtMoney, haptic, normalizeHumation,
  type AppState, type HumationConfig, type NavKey, type Profile,
} from "../../lib/store";
import { t } from "../../lib/i18n";

type ProfilePatch = Partial<Pick<Profile, "name" | "focus" | "role" | "bio" | "currency" | "humation">>;

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

function OptionChips({ label, value, options, slot, colors, onPick }: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  slot: "head" | "body" | "bottom" | "item" | "glasses";
  colors: HumationConfig["colors"];
  onPick: (value: string) => void;
}) {
  return (
    <div className="avatar-group">
      <span className="avatar-group-label">{label}</span>
      <div className="chip-wrap avatar-visual-options" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`chip chip-btn avatar-chip avatar-visual-chip ${value === option.value ? "active" : ""}`}
            aria-pressed={value === option.value}
            title={option.label}
            onClick={() => { haptic(6); onPick(option.value); }}
          >
            <span className="avatar-option-img" aria-hidden="true">
              <Avatar assets={humation1} selections={{ [slot]: option.value }} colors={colors as any} background="transparent" size={44} />
            </span>
            <span className="avatar-option-label">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Swatches({ label, colors, value, onPick }: { label: string; colors: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <div className="avatar-group">
      <span className="avatar-group-label">{label}</span>
      <div className="swatch-row" role="group" aria-label={label}>
        {colors.map((color) => {
          const active = value.toLowerCase() === color.toLowerCase();
          return (
            <button
              key={color}
              type="button"
              className={`swatch ${active ? "active" : ""}`}
              style={{ backgroundColor: color }}
              aria-label={color}
              aria-pressed={active}
              onClick={() => { haptic(6); onPick(color); }}
            >
              {active ? <Check size={12} className="swatch-check" /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const H_SKIN = ["#f6d7bd", "#efc29f", "#d99b72", "#b5764e", "#8a5637"];
const H_HAIR = ["#2a2024", "#5b3625", "#a35f2e", "#d6a14a", "#6a4aa8", "#3f8c82"];
const H_CLOTHES = ["#8b6fd6", "#ff8fb1", "#5aa8ff", "#57c79a", "#f0a45c", "#2f2942"];
const H_BOTTOM = ["#2f2942", "#5b4a86", "#3d6f8f", "#7a5a46", "#1f1f28"];

function humationLabel(v: string) {
  return v.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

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

  const patchHumation = (patch: Partial<HumationConfig>) => {
    const next: HumationConfig = { ...humation, ...patch, selections: { ...humation.selections, ...(patch.selections || {}) }, colors: { ...humation.colors, ...(patch.colors || {}) } };
    onUpdateProfile({ humation: normalizeHumation(next) });
  };
  const randomizeAvatar = () => {
    haptic(10);
    patchHumation({
      active: true,
      selections: { head: pick(HUMATION_HEADS), body: pick(HUMATION_BODIES), bottom: pick(HUMATION_BOTTOMS), item: pick(HUMATION_ITEMS), glasses: pick(HUMATION_GLASSES) },
      colors: { ...humation.colors, skin: pick(H_SKIN), hair: pick(H_HAIR), clothes: pick(H_CLOTHES), bottom: pick(H_BOTTOM) },
    });
  };
  const resetAvatar = () => {
    haptic(8);
    onUpdateProfile({ humation: { ...DEFAULT_HUMATION, active: true } });
  };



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

        <GlassCard
          title={t(lang, "profile.avatarTitle")}
          subtitle={t(lang, "profile.avatarSub")}
          className="span-8"
        >
          <div className="avatar-studio">
            <div className="avatar-preview">
              <span className="avatar-preview-glow" aria-hidden="true" />
              <HumationAvatar config={humation} size={150} className="avatar-preview-doodle" />
              <div className="avatar-preview-actions">
                <button type="button" className="pill ghost with-icon pressable" onClick={randomizeAvatar}>
                  <Shuffle size={14} /> {t(lang, "profile.avatarRandom")}
                </button>
                <button type="button" className="pill ghost with-icon pressable" onClick={resetAvatar}>
                  <RotateCcw size={14} /> {t(lang, "profile.avatarReset")}
                </button>
              </div>
            </div>

            <div className="avatar-options">
              <OptionChips label={t(lang, "humation.head")} value={humation.selections.head} slot="head" colors={humation.colors} options={HUMATION_HEADS.map((v) => ({ value: v, label: humationLabel(v) }))} onPick={(v) => patchHumation({ selections: { ...humation.selections, head: v } })} />
              <OptionChips label={t(lang, "humation.top")} value={humation.selections.body} slot="body" colors={humation.colors} options={HUMATION_BODIES.map((v) => ({ value: v, label: humationLabel(v) }))} onPick={(v) => patchHumation({ selections: { ...humation.selections, body: v } })} />
              <OptionChips label={t(lang, "humation.bottom")} value={humation.selections.bottom} slot="bottom" colors={humation.colors} options={HUMATION_BOTTOMS.map((v) => ({ value: v, label: humationLabel(v) }))} onPick={(v) => patchHumation({ selections: { ...humation.selections, bottom: v } })} />
              <div className="avatar-group-pair">
                <OptionChips label={t(lang, "humation.glasses")} value={humation.selections.glasses} slot="glasses" colors={humation.colors} options={HUMATION_GLASSES.map((v) => ({ value: v, label: humationLabel(v) }))} onPick={(v) => patchHumation({ selections: { ...humation.selections, glasses: v } })} />
                <OptionChips label={t(lang, "humation.item")} value={humation.selections.item} slot="item" colors={humation.colors} options={HUMATION_ITEMS.map((v) => ({ value: v, label: humationLabel(v) }))} onPick={(v) => patchHumation({ selections: { ...humation.selections, item: v } })} />
              </div>
              <div className="avatar-group-pair">
                <Swatches label={t(lang, "humation.skin")} colors={H_SKIN} value={humation.colors.skin} onPick={(v) => patchHumation({ colors: { ...humation.colors, skin: v } })} />
                <Swatches label={t(lang, "humation.hairColor")} colors={H_HAIR} value={humation.colors.hair} onPick={(v) => patchHumation({ colors: { ...humation.colors, hair: v } })} />
              </div>
              <div className="avatar-group-pair">
                <Swatches label={t(lang, "humation.outfit")} colors={H_CLOTHES} value={humation.colors.clothes} onPick={(v) => patchHumation({ colors: { ...humation.colors, clothes: v } })} />
                <Swatches label={t(lang, "humation.bottomColor")} colors={H_BOTTOM} value={humation.colors.bottom} onPick={(v) => patchHumation({ colors: { ...humation.colors, bottom: v } })} />
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard title={t(lang, "profile.editTitle")} subtitle={t(lang, "profile.editSub")} className="span-7">
          <div className="form-stack">
            <label className="field"><span>{t(lang, "settings.name")}</span><input className="input-glass" value={p.name} onChange={(e) => onUpdateProfile({ name: e.target.value })} /></label>
            <label className="field"><span>{t(lang, "profile.role")}</span><input className="input-glass" value={p.role} onChange={(e) => onUpdateProfile({ role: e.target.value })} placeholder={t(lang, "profile.rolePh")} /></label>
            <label className="field"><span>{t(lang, "settings.focus")}</span><input className="input-glass" value={p.focus} onChange={(e) => onUpdateProfile({ focus: e.target.value })} placeholder={t(lang, "profile.focus")} /></label>
            <label className="field"><span>{t(lang, "profile.bio")}</span><textarea className="input-glass textarea" value={p.bio} onChange={(e) => onUpdateProfile({ bio: e.target.value })} placeholder={t(lang, "profile.bioPh")} /></label>
            <div className="field">
              <span>{t(lang, "settings.currency")}</span>
              <div className="chip-wrap">
                {(["INR", "USD"] as const).map((code) => (
                  <button key={code} type="button" className={`chip chip-btn ${p.currency === code ? "active" : ""}`} onClick={() => { haptic(6); onUpdateProfile({ currency: code }); }}>
                    {t(lang, code === "INR" ? "common.currency.inr" : "common.currency.usd")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard title={t(lang, "profile.snapshot")} subtitle={t(lang, "profile.snapshotSub")} className="span-5">
          <div className="setting-row"><span>{t(lang, "money.income")}</span><span className="mono income">{fmtMoney(income, currency)}</span></div>
          <div className="setting-row"><span>{t(lang, "money.expense")}</span><span className="mono expense">{fmtMoney(expense, currency)}</span></div>
          <div className="setting-row"><span>{t(lang, "profile.balance")}</span><span className="mono">{fmtMoney(income - expense, currency)}</span></div>
          <div className="setting-row"><span>{t(lang, "profile.appVersion")}</span><span className="mono">v{APP_VERSION}</span></div>
          <button className="pill ghost" style={{ marginTop: 14 }} onClick={() => { haptic(6); onNavigate("settings"); }}>{t(lang, "settings.title")}</button>
        </GlassCard>
      </div>
    </div>
  );
}
