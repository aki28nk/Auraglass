import { Shuffle, RotateCcw, Check } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";
import { DoodleAvatar } from "../ui/DoodleAvatar";
import {
  APP_VERSION, DEFAULT_AVATAR, fmtMoney, haptic, normalizeAvatar,
  AVATAR_GENDERS, AVATAR_FACES, AVATAR_HAIRS, AVATAR_GLASSES, AVATAR_ACCESSORIES,
  AVATAR_SKINS, AVATAR_HAIR_COLORS,
  type AppState, type AvatarAccessory, type AvatarConfig, type AvatarFace, type AvatarGender,
  type AvatarGlasses, type AvatarHair, type NavKey, type Profile,
} from "../../lib/store";
import { t, type TranslationKey } from "../../lib/i18n";

type ProfilePatch = Partial<Pick<Profile, "name" | "focus" | "role" | "bio" | "currency" | "avatar">>;

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

function OptionChips({ label, value, options, onPick }: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onPick: (value: string) => void;
}) {
  return (
    <div className="avatar-group">
      <span className="avatar-group-label">{label}</span>
      <div className="chip-wrap" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`chip chip-btn avatar-chip ${value === option.value ? "active" : ""}`}
            aria-pressed={value === option.value}
            onClick={() => { haptic(6); onPick(option.value); }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProfilePage({ state, onUpdateProfile, onNavigate }: {
  state: AppState;
  onUpdateProfile: (p: ProfilePatch) => void;
  onNavigate: (k: NavKey) => void;
}) {
  const lang = state.language;
  const p = state.profile!;
  const currency = p.currency;
  const avatar = normalizeAvatar(p.avatar);
  const done = state.tasks.filter((task) => task.done).length;
  const income = state.txs.filter((tx) => tx.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = state.txs.filter((tx) => tx.type === "expense").reduce((a, b) => a + b.amount, 0);

  const patchAvatar = (patch: Partial<AvatarConfig>) => {
    onUpdateProfile({ avatar: normalizeAvatar({ ...avatar, ...patch }) });
  };
  const randomizeAvatar = () => {
    haptic(10);
    onUpdateProfile({
      avatar: {
        gender: pick(AVATAR_GENDERS),
        face: pick(AVATAR_FACES),
        hair: pick(AVATAR_HAIRS),
        glasses: pick(AVATAR_GLASSES),
        accessory: pick(AVATAR_ACCESSORIES),
        skin: pick(AVATAR_SKINS),
        hairColor: pick(AVATAR_HAIR_COLORS),
      },
    });
  };
  const resetAvatar = () => {
    haptic(8);
    onUpdateProfile({ avatar: { ...DEFAULT_AVATAR } });
  };

  const opt = (key: TranslationKey) => t(lang, key);
  const genderOptions = AVATAR_GENDERS.map((value) => ({ value, label: opt(`avatar.gender.${value}` as TranslationKey) }));
  const faceOptions = AVATAR_FACES.map((value) => ({ value, label: opt(`avatar.face.${value}` as TranslationKey) }));
  const hairOptions = AVATAR_HAIRS.map((value) => ({ value, label: opt(`avatar.hair.${value}` as TranslationKey) }));
  const glassesOptions = AVATAR_GLASSES.map((value) => ({ value, label: opt(`avatar.glasses.${value}` as TranslationKey) }));
  const accessoryOptions = AVATAR_ACCESSORIES.map((value) => ({ value, label: opt(`avatar.accessory.${value}` as TranslationKey) }));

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
          <DoodleAvatar avatar={avatar} size={132} className="profile-doodle" />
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
              <DoodleAvatar avatar={avatar} size={136} className="avatar-preview-doodle" />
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
              <OptionChips
                label={t(lang, "profile.avatarGender")}
                value={avatar.gender}
                options={genderOptions}
                onPick={(value) => patchAvatar({ gender: value as AvatarGender })}
              />
              <OptionChips
                label={t(lang, "profile.avatarFace")}
                value={avatar.face}
                options={faceOptions}
                onPick={(value) => patchAvatar({ face: value as AvatarFace })}
              />
              <OptionChips
                label={t(lang, "profile.avatarHair")}
                value={avatar.hair}
                options={hairOptions}
                onPick={(value) => patchAvatar({ hair: value as AvatarHair })}
              />
              <div className="avatar-group-pair">
                <OptionChips
                  label={t(lang, "profile.avatarGlasses")}
                  value={avatar.glasses}
                  options={glassesOptions}
                  onPick={(value) => patchAvatar({ glasses: value as AvatarGlasses })}
                />
                <OptionChips
                  label={t(lang, "profile.avatarAccessory")}
                  value={avatar.accessory}
                  options={accessoryOptions}
                  onPick={(value) => patchAvatar({ accessory: value as AvatarAccessory })}
                />
              </div>
              <div className="avatar-group-pair">
                <div className="avatar-group">
                  <span className="avatar-group-label">{t(lang, "profile.avatarSkin")}</span>
                  <div className="swatch-row" role="group" aria-label={t(lang, "profile.avatarSkin")}>
                    {AVATAR_SKINS.map((color, index) => (
                      <button
                        key={color}
                        type="button"
                        className={`swatch ${avatar.skin === color ? "active" : ""}`}
                        style={{ background: color }}
                        aria-label={`${t(lang, "profile.avatarSkin")} ${index + 1}`}
                        aria-pressed={avatar.skin === color}
                        onClick={() => { haptic(6); patchAvatar({ skin: color }); }}
                      >
                        {avatar.skin === color ? <Check size={14} className="swatch-check" /> : null}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="avatar-group">
                  <span className="avatar-group-label">{t(lang, "profile.avatarHairColor")}</span>
                  <div className="swatch-row" role="group" aria-label={t(lang, "profile.avatarHairColor")}>
                    {AVATAR_HAIR_COLORS.map((color, index) => (
                      <button
                        key={color}
                        type="button"
                        className={`swatch ${avatar.hairColor === color ? "active" : ""}`}
                        style={{ background: color }}
                        aria-label={`${t(lang, "profile.avatarHairColor")} ${index + 1}`}
                        aria-pressed={avatar.hairColor === color}
                        onClick={() => { haptic(6); patchAvatar({ hairColor: color }); }}
                      >
                        {avatar.hairColor === color ? <Check size={14} className="swatch-check" /> : null}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard title={t(lang, "profile.editTitle")} subtitle={t(lang, "profile.editSub")} className="span-7">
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
            <div className="field" style={{ marginBottom: 0 }}>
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

        <GlassCard title={t(lang, "profile.snapshot")} subtitle={t(lang, "profile.snapshotSub")} className="span-5">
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
