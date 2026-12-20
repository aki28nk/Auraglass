import { Fragment, useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { haptic } from "../../lib/store";

type LabTab = "refraction" | "distortion" | "resonance";
type Draft = { transparency: number; blur: number; resonance: number };

const TABS: { key: LabTab; label: string; short: string; caption: string }[] = [
  { key: "refraction", label: "REFRACTION", short: "REF", caption: "Light bends through the pane. Higher values make the glass clearer." },
  { key: "distortion", label: "DISTORTION", short: "DIS", caption: "Frost scatters the scene behind. Higher values soften every edge." },
  { key: "resonance", label: "RESONANCE", short: "RES", caption: "Colour vibrates inside the glass. Higher values deepen the tint." },
];

type Props = {
  onClose: () => void;
  transparency: number;
  blur: number;
  resonance: number;
  onChange: (patch: { transparency?: number; blur?: number; resonance?: number }) => void;
  themeLabel: string;
};

/* Vertical phase bar: pointer drag + keyboard. Local while dragging, commits on release. */
function PhaseBar({ value, min, max, onLive, onCommit, tabLabel }: {
  value: number;
  min: number;
  max: number;
  onLive: (v: number) => void;
  onCommit: (v: number) => void;
  tabLabel: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const latest = useRef(value);
  const [local, setLocal] = useState(value);

  useEffect(() => { latest.current = value; setLocal(value); }, [value]);

  const update = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = 1 - Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const v = Math.round(min + ratio * (max - min));
    latest.current = v;
    setLocal(v);
    onLive(v);
  };
  const pct = Math.max(0, Math.min(100, ((local - min) / (max - min)) * 100));

  return (
    <div className="glasslab-phase">
      <span className="glasslab-phase-label">STABLE</span>
      <div
        ref={trackRef}
        className="glasslab-vtrack"
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          dragging.current = true;
          update(e.clientY);
          haptic(4);
        }}
        onPointerMove={(e) => { if (dragging.current) update(e.clientY); }}
        onPointerUp={(e) => {
          if (!dragging.current) return;
          dragging.current = false;
          e.currentTarget.releasePointerCapture?.(e.pointerId);
          onCommit(latest.current);
          haptic(6);
        }}
        onPointerCancel={() => { dragging.current = false; }}
        onLostPointerCapture={() => { if (dragging.current) { dragging.current = false; onCommit(latest.current); } }}
      >
        <span className="glasslab-vticks" aria-hidden="true" />
        <span className="glasslab-vfill" style={{ height: `${pct}%` }} aria-hidden="true" />
        <span className="glasslab-vthumb" style={{ bottom: `${pct}%` }} aria-hidden="true" />
        <div
          className="glasslab-vhit"
          role="slider"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={tabLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={local}
          onKeyDown={(e) => {
            let v = local;
            if (e.key === "ArrowUp" || e.key === "ArrowRight") v = Math.min(max, local + 1);
            else if (e.key === "ArrowDown" || e.key === "ArrowLeft") v = Math.max(min, local - 1);
            else if (e.key === "PageUp") v = Math.min(max, local + 10);
            else if (e.key === "PageDown") v = Math.max(min, local - 10);
            else if (e.key === "Home") v = min;
            else if (e.key === "End") v = max;
            else return;
            e.preventDefault();
            setLocal(v);
            onLive(v);
            onCommit(v);
          }}
        />
      </div>
      <span className="glasslab-phase-label">OVERLOAD</span>
      <div className="glasslab-phase-marker">
        <span>CURRENT PHASE MARKER</span>
        <strong>{String(local).padStart(3, "0")} · {tabLabel.slice(0, 3).toUpperCase()}</strong>
      </div>
    </div>
  );
}

export function GlassLab({ onClose, transparency, blur, resonance, onChange, themeLabel }: Props) {
  const [tab, setTab] = useState<LabTab>("refraction");
  const [scanning, setScanning] = useState(false);
  const [barsOverlay, setBarsOverlay] = useState(false);
  const labRef = useRef<HTMLDivElement | null>(null);
  const scanTimer = useRef<number | null>(null);
  const commitTimer = useRef<number | null>(null);

  // Draft values keep the preview at 60fps without re-rendering the whole app.
  const [draft, setDraft] = useState<Draft>({ transparency, blur, resonance });
  useEffect(() => { setDraft({ transparency, blur, resonance }); }, [transparency, blur, resonance]);

  useEffect(() => () => {
    if (scanTimer.current) window.clearTimeout(scanTimer.current);
    if (commitTimer.current) window.clearTimeout(commitTimer.current);
  }, []);

  // Match the native status bar to each page's top colour (theme-aware).
  useEffect(() => {
    const root = document.querySelector(".glasslab") as HTMLElement | null;
    let color = "#fbfbfd";
    let dark = false;
    if (root) {
      const probe = document.createElement("span");
      probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden;pointer-events:none;color:var(--lab-top, var(--bg))";
      root.appendChild(probe);
      const cs = getComputedStyle(probe);
      const m = cs.color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) color = "#" + [1, 2, 3].map((i) => Number(m[i]).toString(16).padStart(2, "0")).join("");
      dark = cs.getPropertyValue("--lab-top-dark").trim() === "1";
      probe.remove();
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", color);
    if (Capacitor.isNativePlatform()) {
      StatusBar.setBackgroundColor({ color }).catch(() => undefined);
      StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => undefined);
    }
  }, [tab]);

  // Draw the lab behind the status bar so there is no visible bar at all.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let alive = true;
    StatusBar.setOverlaysWebView({ overlay: true })
      .then(() => { if (alive) setBarsOverlay(true); })
      .catch(() => undefined);
    return () => {
      alive = false;
      setBarsOverlay(false);
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => undefined);
    };
  }, []);

  // Gyro / pointer parallax for the splash artwork.
  useEffect(() => {
    const el = labRef.current;
    if (!el) return;
    let raf: number | null = null;
    let tx = 0;
    let ty = 0;
    const apply = () => {
      raf = null;
      el.style.setProperty("--tilt-x", tx.toFixed(2));
      el.style.setProperty("--tilt-y", ty.toFixed(2));
    };
    const schedule = () => { if (raf == null) raf = requestAnimationFrame(apply); };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null && e.beta == null) return;
      tx = Math.max(-16, Math.min(16, (e.gamma || 0) * 0.55));
      ty = Math.max(-16, Math.min(16, ((e.beta || 0) - 45) * 0.3));
      schedule();
    };
    const onPointer = (e: PointerEvent) => {
      tx = (0.5 - e.clientX / window.innerWidth) * 20;
      ty = (0.5 - e.clientY / window.innerHeight) * 20;
      schedule();
    };
    window.addEventListener("deviceorientation", onOrient);
    window.addEventListener("pointermove", onPointer);
    return () => {
      window.removeEventListener("deviceorientation", onOrient);
      window.removeEventListener("pointermove", onPointer);
      if (raf != null) cancelAnimationFrame(raf);
    };
  }, []);

  const key = tab === "refraction" ? "transparency" : tab === "distortion" ? "blur" : "resonance";
  const value = draft[key];
  const min = tab === "resonance" ? 80 : 0;
  const max = tab === "resonance" ? 220 : 100;
  const activeTab = TABS.find((item) => item.key === tab)!;
  const refractionIndex = (0.73 + draft.transparency / 400).toFixed(3);

  const patchDraft = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const commitDraft = (patch: Partial<Draft>) => {
    if (commitTimer.current) { window.clearTimeout(commitTimer.current); commitTimer.current = null; }
    onChange(patch);
  };
  // Fallback: commit shortly after the last change even if pointerup is missed.
  const scheduleCommit = (patch: Partial<Draft>) => {
    if (commitTimer.current) window.clearTimeout(commitTimer.current);
    commitTimer.current = window.setTimeout(() => {
      commitTimer.current = null;
      onChange(patch);
    }, 450);
  };

  const explore = () => {
    haptic(10);
    setScanning(true);
    if (scanTimer.current) window.clearTimeout(scanTimer.current);
    scanTimer.current = window.setTimeout(() => setScanning(false), 2000);
  };

  const orbStyle = {
    backdropFilter: `blur(${(draft.blur * 0.32).toFixed(1)}px) saturate(${draft.resonance}%)`,
    WebkitBackdropFilter: `blur(${(draft.blur * 0.32).toFixed(1)}px) saturate(${draft.resonance}%)`,
    background: `linear-gradient(150deg, color-mix(in oklab, var(--accent) ${Math.round(draft.resonance / 6)}%, transparent), color-mix(in oklab, var(--accent-2) ${Math.round(draft.resonance / 10)}%, transparent) 60%, transparent)`,
    boxShadow: `0 0 ${Math.round(20 + draft.resonance / 5)}px color-mix(in oklab, var(--accent) 32%, transparent), inset 0 1px 0 rgba(255,255,255,0.45)`,
  } as React.CSSProperties;

  const paneStyle = {
    background: `linear-gradient(180deg, color-mix(in oklab, var(--glass-fill-strong) ${Math.max(18, 100 - draft.transparency * 0.66).toFixed(0)}%, transparent), color-mix(in oklab, var(--glass-fill) ${Math.max(16, 100 - draft.transparency * 0.78).toFixed(0)}%, transparent))`,
    backdropFilter: `blur(${(draft.blur * 0.32).toFixed(1)}px) saturate(${draft.resonance}%)`,
    WebkitBackdropFilter: `blur(${(draft.blur * 0.32).toFixed(1)}px) saturate(${draft.resonance}%)`,
  } as React.CSSProperties;

  return (
    <div ref={labRef} className={`glasslab ${barsOverlay ? "bars-overlay" : ""}`} data-tab={tab}>
      <div className="glasslab-wash" aria-hidden="true" />
      <span className="glasslab-parallax" aria-hidden="true" />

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
        {TABS.map((item, i) => (
          <Fragment key={item.key}>
            {i > 0 && <span className="glasslab-tab-sep" aria-hidden="true">–</span>}
            <button
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              className={`glasslab-tab ${tab === item.key ? "active" : ""}`}
              onClick={() => { haptic(6); setTab(item.key); }}
            >
              {item.label}
            </button>
          </Fragment>
        ))}
      </div>

      <div className="glasslab-body with-phase">
        <div className={`glasslab-stage ${scanning ? "is-scanning" : ""}`} data-tab={tab}>
          <div className="glasslab-scene" aria-hidden="true">
            <span className="glasslab-scene-blob scene-a" />
            <span className="glasslab-scene-blob scene-b" />
            <span className="glasslab-scene-blob scene-c" />
          </div>

          {tab === "refraction" && (
            <div className="glasslab-screen screen-artifact" key="refraction">
              <div className="glasslab-title-box">
                <span className="glasslab-title-corner tl" aria-hidden="true" />
                <span className="glasslab-title-corner tr" aria-hidden="true" />
                <span className="glasslab-title-corner bl" aria-hidden="true" />
                <span className="glasslab-title-corner br" aria-hidden="true" />
                <h2 className="glasslab-title">Glass<br />Lab</h2>
              </div>
              <button type="button" className="glasslab-explore" onClick={() => { haptic(8); setTab("distortion"); }}>EXPLORE</button>
              <div className="glasslab-venn" aria-hidden="true"><span /><span /></div>

              <div className="glasslab-live-preview" aria-hidden="true">
                <span className="glp-orb glp-a" />
                <span className="glp-orb glp-b" />
                <span className="glp-pane" style={paneStyle}>
                  <span className="glp-dot" /> LIVE PREVIEW
                </span>
              </div>

              <div className="glasslab-form">
                <span className="glasslab-label">FORM DIAMETER</span>
                <strong>14.08 — 21</strong>
              </div>
              <div className="glasslab-lines">
                <p><span>02 — depth illusion</span><small>exceeds frame</small></p>
                <p><span>03 — edge boundaries</span><small>dissolving</small></p>
              </div>
              <div className="glasslab-index">
                <span className="glasslab-label">REFRACTION INDEX</span>
                <strong>{refractionIndex} — adaptive</strong>
              </div>
              <span className="glasslab-big-blob" aria-hidden="true" />
            </div>
          )}

          {tab === "distortion" && (
            <div className="glasslab-screen screen-distortion" key="distortion">
              <div className="glasslab-pane">
                <span className="glasslab-title-corner tl" aria-hidden="true" />
                <span className="glasslab-title-corner tr" aria-hidden="true" />
                <span className="glasslab-title-corner bl" aria-hidden="true" />
                <span className="glasslab-title-corner br" aria-hidden="true" />
                <h2 className="glasslab-pane-title">Glass Lab</h2>
                <p className="glasslab-caption">
                  A digital object composed of fractured geometry, optical interference, and simulated memory.
                  It does not evolve with time, but with the observer&apos;s focus.
                </p>
              </div>
              <div className="glasslab-scan" aria-live="polite">
                {scanning ? "Phase Scan Initializing…" : `Phase Scan Ready · ${themeLabel}`}
              </div>
              <div className="glasslab-arc" aria-hidden="true">
                <span className="glasslab-arc-line" />
                <span className="glasslab-orb-mini" style={orbStyle}>
                  <span className="glasslab-orb-core" style={{ opacity: Math.max(0.15, 1 - draft.transparency / 130) }} />
                </span>
              </div>
              <div className="glasslab-credit">
                Artwork &amp; narrative direction
                <strong>NIKIL NK</strong>
              </div>
            </div>
          )}

          {tab === "resonance" && (
            <div className="glasslab-screen screen-origin" key="resonance">
              <h2 className="glasslab-origin-title">Origin<br />Layer</h2>
              <p className="glasslab-origin-sub">Visual structure derived from non-repeating curves and compressed depth gradients.</p>
              <div className="glasslab-log">
                <span className="glasslab-label">OBSERVATION LOG</span>
                <p>01 — surface coherence detected</p>
                <p>02 — transparency locked at <strong>{draft.transparency}%</strong></p>
                <p>03 — distortion field <strong>{draft.blur}%</strong></p>
                <p>04 — resonance <strong>{draft.resonance}%</strong></p>
              </div>
              <div className="glasslab-origin-orb" style={orbStyle}>
                <span className="glasslab-orb-core" style={{ opacity: Math.max(0.15, 1 - draft.transparency / 130), filter: `blur(${(draft.blur * 0.06).toFixed(1)}px)` }} />
              </div>
              <span className="glasslab-big-blob origin" aria-hidden="true" />
              <span className="glasslab-phase-marker origin-marker">
                <span>CURRENT PHASE MARKER</span>
                <strong>12 · 08 · 21</strong>
              </span>
            </div>
          )}
        </div>

        <PhaseBar
          value={value}
          min={min}
          max={max}
          tabLabel={tab === "resonance" ? "DEPTH" : activeTab.label}
          onLive={(v) => patchDraft({ [key]: v } as Partial<Draft>)}
          onCommit={(v) => commitDraft({ [key]: v } as Partial<Draft>)}
        />
      </div>

      <footer className="glasslab-foot">
        <div className="glasslab-explore-wrap">
          <p className="glasslab-explore-note">{activeTab.caption}</p>
        </div>
        <div className="glasslab-credit small-credit">
          Glass Lab · follows theme
          <strong>{themeLabel}</strong>
        </div>
      </footer>

      <span className="glasslab-side left" aria-hidden="true">BUILD STATE: UNSTABLE PROTOTYPE</span>
      <span className="glasslab-side right" aria-hidden="true">BUILD STATE: UNSTABLE PROTOTYPE</span>
    </div>
  );
}
