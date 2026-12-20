import { useEffect, useRef, useState } from "react";
import { haptic } from "../../lib/store";

type LabTab = "refraction" | "distortion" | "resonance";

const TABS: { key: LabTab; label: string; caption: string }[] = [
  { key: "refraction", label: "REFRACTION", caption: "Light bends through the pane. Higher values make the glass clearer." },
  { key: "distortion", label: "DISTORTION", caption: "Frost scatters the scene behind. Higher values soften every edge." },
  { key: "resonance", label: "RESONANCE", caption: "Colour vibrates inside the glass. Higher values deepen the tint." },
];

type Props = {
  open: boolean;
  onClose: () => void;
  transparency: number;
  blur: number;
  resonance: number;
  onChange: (patch: { transparency?: number; blur?: number; resonance?: number }) => void;
  themeLabel: string;
};

export function GlassLab({ open, onClose, transparency, blur, resonance, onChange, themeLabel }: Props) {
  const [tab, setTab] = useState<LabTab>("distortion");
  const [scanning, setScanning] = useState(false);
  const scanTimer = useRef<number | null>(null);

  useEffect(() => () => { if (scanTimer.current) window.clearTimeout(scanTimer.current); }, []);
  if (!open) return null;

  const value = tab === "refraction" ? transparency : tab === "distortion" ? blur : resonance;
  const min = tab === "resonance" ? 80 : 0;
  const max = tab === "resonance" ? 220 : 100;
  const pct = ((value - min) / (max - min)) * 100;

  const setValue = (next: number) => {
    const v = Math.max(min, Math.min(max, Math.round(next)));
    if (tab === "refraction") onChange({ transparency: v });
    else if (tab === "distortion") onChange({ blur: v });
    else onChange({ resonance: v });
  };

  const explore = () => {
    haptic(10);
    setScanning(true);
    if (scanTimer.current) window.clearTimeout(scanTimer.current);
    scanTimer.current = window.setTimeout(() => setScanning(false), 2200);
  };

  const caption = TABS.find((item) => item.key === tab)?.caption ?? "";
  const activeIndex = TABS.findIndex((item) => item.key === tab) + 1;

  return (
    <div className="glasslab" role="dialog" aria-modal="true" aria-label="Glass Lab">
      <div className="glasslab-wash" aria-hidden="true" />

      <header className="glasslab-head">
        <span className="glasslab-brand">AKI TOOLKIT <sup>™</sup></span>
        <button type="button" className="glasslab-menu" onClick={() => { haptic(6); onClose(); }} aria-label="Close glass lab">
          <span />
        </button>
      </header>

      <button type="button" className="glasslab-back" onClick={() => { haptic(6); onClose(); }}>
        <span aria-hidden="true">‹</span> BACK
      </button>

      <div className="glasslab-meta">
        <span>Artifact ID 017</span>
        <span className="glasslab-build">BUILD STATE: STABLE</span>
      </div>

      <div className="glasslab-tabs" role="tablist" aria-label="Glass parameters">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className={`glasslab-tab ${tab === item.key ? "active" : ""}`}
            onClick={() => { haptic(6); setTab(item.key); }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="glasslab-body">
        <div className={`glasslab-stage ${scanning ? "is-scanning" : ""}`}>
          <span className="glasslab-corner tl" aria-hidden="true" />
          <span className="glasslab-corner tr" aria-hidden="true" />
          <span className="glasslab-corner bl" aria-hidden="true" />
          <span className="glasslab-corner br" aria-hidden="true" />

          <div
            className="glasslab-orb"
            aria-hidden="true"
            style={{
              backdropFilter: `blur(${(blur * 0.32).toFixed(1)}px) saturate(${resonance}%)`,
              WebkitBackdropFilter: `blur(${(blur * 0.32).toFixed(1)}px) saturate(${resonance}%)`,
              background: `linear-gradient(150deg, color-mix(in oklab, var(--accent) ${Math.round(resonance / 6)}%, transparent), color-mix(in oklab, var(--accent-2) ${Math.round(resonance / 10)}%, transparent) 60%, transparent)`,
              boxShadow: `0 0 ${Math.round(20 + resonance / 5)}px color-mix(in oklab, var(--accent) 32%, transparent), inset 0 1px 0 rgba(255,255,255,0.45)`,
            }}
          >
            <span
              className="glasslab-orb-core"
              style={{ opacity: Math.max(0.15, 1 - transparency / 130), filter: `blur(${(blur * 0.06).toFixed(1)}px)` }}
            />
          </div>

          <h2 className="glasslab-title">Fractal Glass</h2>
          <p className="glasslab-caption">
            A digital object composed of fractured geometry, optical interference, and simulated memory.
            It does not evolve with time, but with the observer&apos;s focus.
          </p>

          <div className="glasslab-scan" aria-live="polite">
            {scanning ? "Phase Scan Initializing…" : `Phase ${activeIndex} of 3 · ${themeLabel}`}
          </div>

          <div className="glasslab-mini" aria-hidden="true">
            <span className="glasslab-mini-orb" style={{ backdropFilter: `blur(${(blur * 0.18).toFixed(1)}px) saturate(${resonance}%)`, WebkitBackdropFilter: `blur(${(blur * 0.18).toFixed(1)}px) saturate(${resonance}%)` }} />
            <span className="glasslab-mini-ring" />
          </div>

          <div className="glasslab-readouts">
            <div>
              <span className="glasslab-label">FORM DIAMETER</span>
              <strong>14.08 — 21</strong>
            </div>
            <div>
              <span className="glasslab-label">02 — depth illusion</span>
              <span className="glasslab-small">exceeds frame</span>
            </div>
            <div>
              <span className="glasslab-label">03 — edge boundaries</span>
              <span className="glasslab-small">dissolving</span>
            </div>
            <div className="glasslab-index">
              <span className="glasslab-label">REFRACTION INDEX</span>
              <strong>0.{(73 + Math.round(pct / 4)).toString().padStart(2, "0")} — adaptive</strong>
            </div>
          </div>
        </div>

        <div className="glasslab-phase">
          <span className="glasslab-phase-label">STABLE</span>
          <div className="glasslab-vtrack">
            <span className="glasslab-vticks" aria-hidden="true" />
            <span className="glasslab-vfill" style={{ height: `${pct}%` }} aria-hidden="true" />
            <input
              className="glasslab-vslider"
              type="range"
              min={min}
              max={max}
              value={value}
              aria-label={TABS.find((item) => item.key === tab)?.label}
              onChange={(e) => setValue(Number(e.target.value))}
            />
          </div>
          <span className="glasslab-phase-label">OVERLOAD</span>
          <div className="glasslab-phase-marker">
            <span>CURRENT PHASE MARKER</span>
            <strong>{String(value).padStart(3, "0")} · {tab.slice(0, 3).toUpperCase()}</strong>
          </div>
        </div>
      </div>

      <footer className="glasslab-foot">
        <div className="glasslab-explore-wrap">
          <button type="button" className="glasslab-explore" onClick={explore}>EXPLORE</button>
          <p className="glasslab-explore-note">{caption}</p>
        </div>
        <div className="glasslab-credit">
          Artwork &amp; narrative direction
          <strong>JOHN DEAN</strong>
        </div>
      </footer>

      <span className="glasslab-side left" aria-hidden="true">BUILD STATE: UNSTABLE PROTOTYPE</span>
      <span className="glasslab-side right" aria-hidden="true">BUILD STATE: UNSTABLE PROTOTYPE</span>
    </div>
  );
}
