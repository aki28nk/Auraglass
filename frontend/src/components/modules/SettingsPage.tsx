import { useEffect, useState } from "react";
import { RefreshCw, CheckCircle2, Download, Sparkles } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";
import {
  ACCENTS, APP_VERSION, compareVersions, haptic,
  type AccentKey, type AppState, type NavKey, type ThemeMode,
} from "../../lib/store";
import { LANGUAGES, t, type TranslationKey } from "../../lib/i18n";
import { checkForUpdate, getInstallPermission, isNativeApp, openInstallSettings, type UpdateInfo } from "../../lib/update";
import { useUpdateInstaller } from "../../lib/useUpdateInstaller";
import { UpdateInstallStatus } from "../ui/UpdateInstallStatus";
import { ChangelogBox } from "../ui/ChangelogBox";
import { ThanjavurPainting } from "../ui/ThanjavurPainting";
import { GlassLab } from "../ui/GlassLab";
import { discoverEgg, getDiscoveredEggs } from "../../lib/eggs";

const THEME_MODES: ThemeMode[] = ["light", "dark", "amoled", "auto"];
const THEME_KEYS: Record<ThemeMode, TranslationKey> = {
  light: "theme.light",
  dark: "theme.dark",
  amoled: "theme.amoled",
  auto: "theme.auto",
};
const BASE_ACCENT_KEYS: AccentKey[] = ["lilac", "rose", "mint", "amber", "ocean", "mylapore", "maravali", "temple", "chettinad", "tamilsilk", "kumbakonam", "palani", "thanjavur", "silambu", "trichy", "chennai"];
const ACCENT_NAMES: Record<AccentKey, TranslationKey> = {
  lilac: "accent.lilac",
  rose: "accent.rose",
  mint: "accent.mint",
  amber: "accent.amber",
  ocean: "accent.ocean",
  mylapore: "accent.mylapore",
  maravali: "accent.maravali",
  temple: "accent.temple",
  chettinad: "accent.chettinad",
  tamilsilk: "accent.tamilsilk",
  kumbakonam: "accent.kumbakonam",
  palani: "accent.palani",
  thanjavur: "accent.thanjavur",
  silambu: "accent.silambu",
  trichy: "accent.trichy",
  chennai: "accent.chennai",
  coffee: "accent.coffee",
};

type CheckState = "idle" | "checking" | "uptodate" | "available" | "error";

export function SettingsPage({
  state, onThemeModeChange, onMenuMotionChange, onLanguageChange, onAccentChange, onTransparencyChange, onGlassBlurChange, onGlassResonanceChange, onUpdateProfile, onNavigate,
}: {
  state: AppState;
  onThemeModeChange: (m: ThemeMode) => void;
  onMenuMotionChange: (m: "flow-vertical" | "flow-horizontal" | "calm") => void;
  onLanguageChange: (lang: AppState["language"]) => void;
  onAccentChange: (accent: AccentKey) => void;
  onTransparencyChange: (value: number) => void;
  onGlassBlurChange: (value: number) => void;
  onGlassResonanceChange: (value: number) => void;
  onUpdateProfile: (p: { name?: string; focus?: string; currency?: "INR" | "USD" }) => void;
  onNavigate: (k: NavKey) => void;
}) {
  const lang = state.language;
  const p = state.profile!;
  const coffeeUnlocked = getDiscoveredEggs().includes("coffee");
  const [check, setCheck] = useState<CheckState>("idle");
  const [showChangelog, setShowChangelog] = useState(false);
  const [egg, setEgg] = useState(0);
  const [eggMsg, setEggMsg] = useState("");
  const [thanjavurClicks, setThanjavurClicks] = useState(0);
  const [thanjavurPaint, setThanjavurPaint] = useState(false);
  const [glassLabOpen, setGlassLabOpen] = useState(false);
  const [latest, setLatest] = useState<UpdateInfo | null>(null);
  const install = useUpdateInstaller();
  const native = isNativeApp();
  const [installAllowed, setInstallAllowed] = useState(false);

  // Keep the "Install permission" row in sync when returning from Android settings.
  useEffect(() => {
    if (!native) return;
    let alive = true;
    const refresh = () => {
      getInstallPermission().then((p) => {
        if (alive) setInstallAllowed(p === "granted");
      });
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [native]);

  const runUpdateCheck = async () => {
    haptic(6);
    setCheck("checking");
    setLatest(null);
    const info = await checkForUpdate();
    if (!info) {
      setCheck("error");
      return;
    }
    if (compareVersions(info.version, APP_VERSION) > 0) {
      setLatest(info);
      setCheck("available");
    } else {
      setCheck("uptodate");
    }
  };

  return (
    <>
      <ThanjavurPainting active={thanjavurPaint} />
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "settings.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "settings.title")}</h1>
          <p className="page-sub">{t(lang, "settings.sub")}</p>
        </div>
      </div>
      <div className="grid-cards">
        <GlassCard
          title={t(lang, "settings.appearance")}
          subtitle={t(lang, "settings.appearanceSub")}
          className="span-6"
        >
          <div className="settings-group">
            <div className="field">
              <span>{t(lang, "settings.theme")}</span>
              <div className="chip-wrap">
                {THEME_MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`chip chip-btn ${state.themeMode === m ? "active" : ""}`}
                    aria-pressed={state.themeMode === m}
                    onClick={() => { haptic(6); onThemeModeChange(m); }}
                  >
                    {t(lang, THEME_KEYS[m])}
                  </button>
                ))}
              </div>
              <p className="muted hint-text">{t(lang, "settings.themeHint")}</p>
            </div>

            <div className="field">
              <span>{t(lang, "settings.accent")}</span>
              <div className="accent-picker" role="group" aria-label={t(lang, "settings.accent")}>
                {(coffeeUnlocked ? [...BASE_ACCENT_KEYS, "coffee" as AccentKey] : BASE_ACCENT_KEYS).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`accent-swatch ${state.accent === key ? "active" : ""}`}
                    aria-pressed={state.accent === key}
                    onClick={() => {
                      haptic(6);
                      onAccentChange(key);
                      if (key === "thanjavur") {
                        const n = thanjavurClicks + 1;
                        if (n >= 4) {
                          setThanjavurClicks(0);
                          discoverEgg("thanjavur");
                          haptic(24);
                          setThanjavurPaint(true);
                          window.setTimeout(() => setThanjavurPaint(false), 3400);
                        } else {
                          setThanjavurClicks(n);
                        }
                      } else {
                        setThanjavurClicks(0);
                      }
                    }}
                  >
                    <span
                      className="accent-dot"
                      style={{ background: `linear-gradient(135deg, ${ACCENTS[key].accent2}, ${ACCENTS[key].accent})` }}
                    />
                    <span>{t(lang, ACCENT_NAMES[key])}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field transparency-field">
              <div className="transparency-head">
                <span>{t(lang, "settings.transparency")}</span>
                <span className="transparency-value mono">{state.transparency}%</span>
              </div>
              <input
                type="range"
                className="transparency-slider"
                min={0}
                max={100}
                step={1}
                value={state.transparency}
                aria-label={t(lang, "settings.transparency")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={state.transparency}
                aria-valuetext={`${state.transparency}%`}
                onChange={(e) => onTransparencyChange(Number(e.target.value))}
                onPointerUp={() => haptic(6)}
                onKeyUp={() => haptic(5)}
              />
              <div className="transparency-scale" aria-hidden="true">
                <span>{t(lang, "settings.transparencySolid")}</span>
                <span>{t(lang, "settings.transparencyClear")}</span>
              </div>
            </div>

            <div className="field transparency-field">
              <div className="transparency-head">
                <span>{t(lang, "settings.blur")}</span>
                <span className="transparency-value mono blur-value">{state.glassBlur}%</span>
              </div>
              <input
                type="range"
                className="transparency-slider blur-slider"
                min={0}
                max={100}
                step={1}
                value={state.glassBlur}
                aria-label={t(lang, "settings.blur")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={state.glassBlur}
                aria-valuetext={`${state.glassBlur}%`}
                onChange={(e) => onGlassBlurChange(Number(e.target.value))}
                onPointerUp={() => haptic(6)}
                onKeyUp={() => haptic(5)}
              />
              <div className="transparency-scale" aria-hidden="true">
                <span>{t(lang, "settings.blurSharp")}</span>
                <span>{t(lang, "settings.blurSoft")}</span>
              </div>
              <div className="transparency-preview" aria-hidden="true">
                <span className="tp-orb tp-orb-a" />
                <span className="tp-orb tp-orb-b" />
                <span
                  className="tp-pane glass-panel"
                  style={{
                    background: `linear-gradient(180deg, color-mix(in oklab, var(--glass-fill-strong) ${Math.max(18, 100 - state.transparency * 0.66).toFixed(0)}%, transparent), color-mix(in oklab, var(--glass-fill) ${Math.max(16, 100 - state.transparency * 0.78).toFixed(0)}%, transparent))`,
                    backdropFilter: `blur(${(state.glassBlur * 0.32).toFixed(1)}px) saturate(${(118 + state.glassBlur * 0.34).toFixed(0)}%)`,
                    WebkitBackdropFilter: `blur(${(state.glassBlur * 0.32).toFixed(1)}px) saturate(${(118 + state.glassBlur * 0.34).toFixed(0)}%)`,
                  }}
                >
                  <Sparkles size={14} /> {t(lang, "settings.transparencyPreview")}
                </span>
              </div>
              <p className="muted hint-text">{t(lang, "settings.transparencyHint")}</p>
            </div>

            <div className="field">
              <span>{t(lang, "settings.menuMotion")}</span>
              <div className="chip-wrap">
                {(["flow-vertical","flow-horizontal","calm"] as const).map((m) => (
                  <button key={m} type="button" className={`chip chip-btn ${state.menuMotion === m ? "active" : ""}`} onClick={() => { haptic(6); onMenuMotionChange(m); }}>
                    {t(lang, m === "flow-vertical" ? "motion.flowVertical" : m === "flow-horizontal" ? "motion.flowHorizontal" : "motion.calm")}
                  </button>
                ))}
              </div>
              <div className="muted small">{t(lang, "settings.menuMotionSub")}</div>
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <span>{t(lang, "settings.language")}</span>
              <div className="lang-picker" role="group" aria-label={t(lang, "settings.language")}>
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    className={`lang-pill ${lang === item.code ? "active" : ""}`}
                    aria-pressed={lang === item.code}
                    onClick={() => { haptic(6); onLanguageChange(item.code); }}
                  >
                    {item.native}
                  </button>
                ))}
              </div>
              <p className="muted hint-text">{t(lang, "settings.languageSub")}</p>
            </div>

            <div className="field">
              <span>{t(lang, "settings.glassLab")}</span>
              <button type="button" className="pill primary" onClick={() => { haptic(8); setGlassLabOpen(true); }}>
                {t(lang, "glasslab.open")}
              </button>
              <p className="muted hint-text">{t(lang, "settings.glassLabSub")}</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard
          title={t(lang, "settings.avatarStudio")}
          subtitle={t(lang, "settings.avatarStudioSub")}
          className="span-6"
        >
          <p className="muted small">{t(lang, "profile.avatarSub")}</p>
          <button className="pill primary" type="button" style={{ marginTop: 12 }} onClick={() => { haptic(8); onNavigate("avatar"); }}>
            {t(lang, "settings.avatarStudio")}
          </button>
        </GlassCard>

        <GlassCard
          title={t(lang, "settings.account")}
          subtitle={t(lang, "settings.accountSub")}
          className="span-6"
        >
          <div className="form-stack">
            <label className="field">
              <span>{t(lang, "settings.name")}</span>
              <input
                className="input-glass"
                value={p.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
              />
            </label>
            <label className="field">
              <span>{t(lang, "settings.focus")}</span>
              <input
                className="input-glass"
                value={p.focus}
                onChange={(e) => onUpdateProfile({ focus: e.target.value })}
              />
            </label>
            <div className="field">
              <span>{t(lang, "settings.currency")}</span>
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
          <button
            className="pill ghost"
            style={{ marginTop: 14 }}
            onClick={() => { haptic(6); onNavigate("profile"); }}
          >
            {t(lang, "settings.openProfile")}
          </button>
        </GlassCard>

        <GlassCard
          title={t(lang, "settings.updates")}
          subtitle={t(lang, "settings.updatesSub")}
          className="span-6"
          action={<span className="badge">v{APP_VERSION}</span>}
        >
          <div className="update-panel">
            <div className="setting-row">
              <span>{t(lang, "settings.currentVersion")}</span>
              <span className="mono">v{APP_VERSION}</span>
            </div>
            {native && (
              <div className="setting-row">
                <span>{t(lang, "settings.installPermission")}</span>
                <span className="update-perm">
                  {installAllowed ? (
                    <span className="with-icon update-perm-ok">
                      <CheckCircle2 size={14} /> {t(lang, "settings.installPermissionOn")}
                    </span>
                  ) : (
                    <>
                      <span className="update-perm-off">{t(lang, "settings.installPermissionOff")}</span>
                      <button
                        type="button"
                        className="pill ghost update-perm-btn"
                        onClick={() => { haptic(6); void openInstallSettings(); }}
                      >
                        {t(lang, "settings.allow")}
                      </button>
                    </>
                  )}
                </span>
              </div>
            )}
            {check === "available" && latest && (
              <div className="notice update-available" role="status">
                <Sparkles size={16} />
                <span>{t(lang, "settings.newAvailable", { version: latest.version })}</span>
              </div>
            )}
            {check === "uptodate" && (
              <div className="notice" role="status">
                <CheckCircle2 size={16} />
                <span>{t(lang, "settings.upToDate")}</span>
              </div>
            )}
            {check === "error" && (
              <div className="notice warn-notice" role="status">
                <span>{t(lang, "settings.checkError")}</span>
              </div>
            )}
            <UpdateInstallStatus lang={lang} install={install} url={latest?.url} />
            <div className="timer-actions">
              <button
                className="pill primary pressable with-icon"
                type="button"
                disabled={check === "checking" || install.busy}
                onClick={runUpdateCheck}
              >
                <RefreshCw size={15} className={check === "checking" ? "spin" : ""} />
                {check === "checking" ? t(lang, "settings.checking") : t(lang, "settings.checkUpdates")}
              </button>
              {check === "available" && latest && install.phase !== "downloading" && install.phase !== "installer" && (
                <button
                  className="pill ghost with-icon"
                  type="button"
                  onClick={() => { haptic(10); void install.start(latest.url || "", latest.version); }}
                >
                  <Download size={15} /> {install.phase === "error" || install.phase === "permission" ? t(lang, "update.retry") : t(lang, "update.now")}
                </button>
              )}
            </div>
          </div>
        </GlassCard>

        <GlassCard title={t(lang, "settings.about")} subtitle={t(lang, "settings.aboutSub")} className="span-6">
          <div className="setting-row"><span>{t(lang, "settings.aboutApp")}</span><span className="mono">AkiToolkit</span></div>
          <div className="setting-row" onClick={() => { const n=egg+1; setEgg(n); if(n>=5){ discoverEgg("version"); setEggMsg("Made with love in Chennai 🌊 • Nandri!"); setEgg(0);} }} style={{cursor:"pointer"}}><span>{t(lang, "settings.aboutVersion")}</span><span className="mono">v{APP_VERSION}</span></div>
          {eggMsg && <div className="notice" role="status"><span>{eggMsg}</span></div>}
          <div className="setting-row"><span>{t(lang, "settings.aboutHaptics")}</span><span className="mono">{t(lang, "settings.aboutHapticsOn")}</span></div>
          <div className="setting-row"><span>{t(lang, "settings.aboutData")}</span><span className="mono">{t(lang, "settings.aboutDataLocal")}</span></div>
          <button
            type="button"
            className="pill ghost"
            style={{ marginTop: 14 }}
            onClick={() => { setShowChangelog(true); }}
          >
            {t(lang, "changelog.title")}
          </button>
        </GlassCard>
        <GlassLab
          open={glassLabOpen}
          onClose={() => setGlassLabOpen(false)}
          transparency={state.transparency}
          blur={state.glassBlur}
          resonance={state.glassResonance}
          themeLabel={t(lang, THEME_KEYS[state.themeMode])}
          onChange={(patch) => {
            if (patch.transparency !== undefined) onTransparencyChange(patch.transparency);
            if (patch.blur !== undefined) onGlassBlurChange(patch.blur);
            if (patch.resonance !== undefined) onGlassResonanceChange(patch.resonance);
          }}
        />
        {showChangelog && <ChangelogBox lang={lang} onClose={() => setShowChangelog(false)} />}
      </div>
    </div>
    </>
  );
}
