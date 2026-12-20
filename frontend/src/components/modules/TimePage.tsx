import { useState } from "react";
import { Pause, Play, RotateCcw, TimerReset } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";
import type { AppState } from "../../lib/store";
import { haptic } from "../../lib/store";
import { t, type TranslationKey } from "../../lib/i18n";

function fmtTime(total: number) {
  const safe = Math.max(0, Math.floor(total));
  const m = Math.floor(safe / 60).toString().padStart(2, "0");
  const s = (safe % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const PRESETS: Array<{ key: TranslationKey; labelKey: TranslationKey; secs: number; minutes: number }> = [
  { key: "time.preset1", labelKey: "time.preset1", secs: 25 * 60, minutes: 25 },
  { key: "time.preset2", labelKey: "time.preset2", secs: 5 * 60, minutes: 5 },
  { key: "time.preset3", labelKey: "time.preset3", secs: 15 * 60, minutes: 15 },
  { key: "time.preset4", labelKey: "time.preset4", secs: 50 * 60, minutes: 50 },
];

const LABEL_KEYS: Record<string, TranslationKey> = {
  "time.session": "time.session",
  "time.preset1": "time.preset1",
  "time.preset2": "time.preset2",
  "time.preset3": "time.preset3",
  "time.preset4": "time.preset4",
};

const RING_RADIUS = 92;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function translateLabel(label: string, lang: AppState["language"]) {
  const key = LABEL_KEYS[label] ?? (label === "Focus session" ? "time.session" : undefined);
  return key ? t(lang, key) : label;
}

export function TimePage({ state, onStart, onPause, onReset }: {
  state: AppState;
  onStart: () => void;
  onPause: () => void;
  onReset: (seconds?: number, label?: string) => void;
}) {
  const [omPulse, setOmPulse] = useState(false);
  const [customMin, setCustomMin] = useState(30);
  const lang = state.language;
  const { running, secondsLeft, totalSeconds, label } = state.timer;
  const safeTotal = Math.max(1, totalSeconds || 25 * 60);
  const remaining = Math.max(0, Math.min(1, secondsLeft / safeTotal));
  const dashOffset = RING_CIRCUMFERENCE * (1 - remaining);
  const done = secondsLeft === 0;
  const activePreset = PRESETS.find((preset) => preset.secs === safeTotal && (label === preset.labelKey || label === "Focus session"));
  const statusKey: TranslationKey = running ? "time.running" : done ? "time.complete" : "time.paused";
  const labelText = translateLabel(label, lang);
  const currentTotal = safeTotal;

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">{t(lang, "time.eyebrow")}</p>
          <h1 className="page-title">{t(lang, "time.title")}</h1>
          <p className="page-sub">{t(lang, "time.sub")}</p>
        </div>
      </div>
      <div className="grid-cards">
        <GlassCard
          title={t(lang, "time.cardTitle")}
          subtitle={t(lang, "time.session")}
          className="span-7 pomodoro-card"
          action={<span className={`badge ${running ? "pomo-live" : ""}`}>{t(lang, statusKey)}</span>}
        >
          <div className={`pomodoro-stage ${running ? "is-running" : ""} ${done ? "is-done" : ""}`}>
            <div
              className={`pomo-ring-wrap ${omPulse ? "om-pulse" : ""}`}
              role="img"
              aria-label={`${t(lang, "time.ringAria")}: ${fmtTime(secondsLeft)} — ${labelText}`}
              onDoubleClick={() => { haptic(10); setOmPulse(true); window.setTimeout(() => setOmPulse(false), 2300); }}
            >
              {omPulse && <span className="om-glyph" aria-hidden="true">ஓம்</span>}
              <span className="pomo-glow" aria-hidden="true" />
              <svg className="pomo-svg" viewBox="0 0 220 220" aria-hidden="true">
                <defs>
                  <linearGradient id="pomoRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" className="pomo-stop-a" />
                    <stop offset="55%" className="pomo-stop-b" />
                    <stop offset="100%" className="pomo-stop-c" />
                  </linearGradient>
                </defs>
                <circle cx="110" cy="110" r={RING_RADIUS} className="pomo-track" />
                <circle cx="110" cy="110" r={RING_RADIUS} className="pomo-tick" />
                <circle
                  cx="110"
                  cy="110"
                  r={RING_RADIUS}
                  className="pomo-progress"
                  stroke="url(#pomoRingGradient)"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 110 110)"
                />
              </svg>
              <div className="pomo-center">
                <span className="pomo-status">{t(lang, statusKey)}</span>
                <strong className="pomo-time mono" aria-live="polite">{fmtTime(secondsLeft)}</strong>
                <span className="pomo-label">{done ? t(lang, "time.complete") : labelText}</span>
              </div>
            </div>
          </div>

          <div className="timer-actions pomo-controls">
            {!running ? (
              <button className="pill primary pressable with-icon pomo-main-btn" onClick={() => { haptic(8); onStart(); }}>
                <Play size={17} /> {done ? t(lang, "time.restart") : t(lang, "time.start")}
              </button>
            ) : (
              <button className="pill primary pressable with-icon pomo-main-btn" onClick={() => { haptic(8); onPause(); }}>
                <Pause size={17} /> {t(lang, "time.pause")}
              </button>
            )}
            <button
              className="pill ghost with-icon"
              onClick={() => { haptic(8); onReset(currentTotal, label || "time.session"); }}
            >
              <RotateCcw size={15} /> {t(lang, "time.reset")}
            </button>
          </div>
        </GlassCard>

        <GlassCard
          title={t(lang, "time.presets")}
          subtitle={t(lang, "time.presetsSub")}
          className="span-5"
          action={<span className="badge"><TimerReset size={12} /> {fmtTime(currentTotal)}</span>}
        >
          <div className="pomo-modes" role="group" aria-label={t(lang, "time.presets")}>
            {PRESETS.map((preset) => {
              const active = activePreset?.key === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  className={`pomo-mode bump-3d ${active ? "active" : ""}`}
                  aria-pressed={active}
                  onClick={() => { haptic(6); onReset(preset.secs, preset.labelKey); }}
                >
                  <span className="pomo-mode-dot" aria-hidden="true" />
                  <span className="pomo-mode-text">
                    <strong>{t(lang, preset.key)}</strong>
                    <small className="mono">{preset.minutes}:00</small>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="pomo-custom">
            <div className="pomo-custom-head">
              <span className="pomo-custom-label">{t(lang, "time.custom")}</span>
              <span className="pomo-custom-value mono">{customMin} {t(lang, "time.minutes")}</span>
            </div>
            <input
              type="range"
              min={1}
              max={180}
              step={1}
              value={customMin}
              onChange={(e) => setCustomMin(Math.max(1, Math.min(180, Number(e.target.value) || 1)))}
              onPointerUp={() => haptic(5)}
              className="transparency-slider pomo-custom-slider"
              aria-label={t(lang, "time.custom")}
              aria-valuemin={1}
              aria-valuemax={180}
              aria-valuenow={customMin}
            />
            <div className="pomo-custom-scale" aria-hidden="true">
              <span>1</span>
              <span>60</span>
              <span>180</span>
            </div>
            <div className="pomo-custom-row">
              <button type="button" className="pill ghost" onClick={() => { haptic(6); onReset(customMin * 60, "time.session"); }}>
                {t(lang, "time.set")}
              </button>
              <button type="button" className="pill primary with-icon" onClick={() => { haptic(8); onReset(customMin * 60, "time.session"); onStart(); }}>
                <Play size={14} /> {t(lang, "time.start")}
              </button>
            </div>
            <p className="muted pomo-hint">{t(lang, "time.customSub")}</p>
          </div>
          <p className="muted pomo-hint">{t(lang, "time.hint")}</p>
        </GlassCard>
      </div>
    </div>
  );
}
