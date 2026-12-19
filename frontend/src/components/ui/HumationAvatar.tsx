import { useId } from "react";
import { normalizeHumation, type HumationConfig } from "../../lib/store";

type Props = { config: HumationConfig | undefined; size?: number; className?: string };

const HEADS = {
  "fluffy-bob": (c: string, s: string) => (
    <g>
      <path d="M64 102c-4-30 10-58 44-62 34 4 48 32 44 62-10-18-24-24-44-18-20-6-34 0-44 18Z" fill={c} />
      <path d="M56 112c-6 10-4 28 4 44 6-8 8-18 8-30l-2-8 8 2c-2-10 2-22 10-28-12 2-20 10-28 20Z" fill={c} />
      <path d="M160 112c6 10 4 28-4 44-6-8-8-18-8-30l2-8-8 2c2-10-2-22-10-28 12 2 20 10 28 20Z" fill={c} />
    </g>
  ),
  "short-wave": (c: string) => (
    <path d="M66 100c0-30 14-52 42-56 30 4 44 26 44 56-10-16-24-24-42-20-20-4-34 4-44 20Z" fill={c} />
  ),
  "bun": (c: string) => (
    <g>
      <path d="M66 100c0-30 14-52 42-56 30 4 44 26 44 56-10-16-24-24-42-20-20-4-34 4-44 20Z" fill={c} />
      <circle cx="108" cy="40" r="16" fill={c} />
      <path d="M96 40c4-6 16-8 24-2" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  "curly": (c: string) => (
    <g>
      {[[72,72,14],[90,58,15],[110,54,15],[130,60,14],[146,76,13],[60,90,12],[154,92,12]].map(([cx,cy,r],i)=>(
        <circle key={i} cx={cx} cy={cy} r={r} fill={c} />
      ))}
      <path d="M72 100c8-14 22-20 36-18 16-2 30 4 38 18" fill={c} />
    </g>
  ),
  "bald": () => null,
} as const;

const BODIES = {
  "cropped-shirt": (c: string) => (
    <g>
      <path d="M70 150c6-18 20-28 38-30 18 2 32 12 38 30l6 26c-18 10-34 14-44 14s-26-4-44-14Z" fill={c} />
      <path d="M94 122l14 18 14-18" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  "hoodie": (c: string) => (
    <g>
      <path d="M66 152c6-20 22-32 42-34 20 2 36 14 42 34l6 28c-20 10-36 14-48 14s-28-4-48-14Z" fill={c} />
      <path d="M95 121l13 24 13-24M100 145v20" fill="none" stroke="rgba(0,0,0,.16)" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  "jacket": (c: string) => (
    <g>
      <path d="M68 150c6-18 20-28 40-30 20 2 34 12 40 30l8 28c-20 10-36 14-48 14s-28-4-48-14Z" fill={c} />
      <path d="M108 122v66M92 122l16 18 16-18" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
} as const;

const BOTTOMS = {
  "wide-pants": (c: string) => (
    <path d="M78 184l-10 54c10 4 20 4 30 0l10-34 10 34c10 4 20 4 30 0l-10-54c-18 8-42 8-60 0Z" fill={c} />
  ),
  "skirt": (c: string) => (
    <path d="M74 184c20 8 48 8 68 0l10 52c-26 10-62 10-88 0Z" fill={c} />
  ),
  "shorts": (c: string) => (
    <path d="M80 186l-6 34c10 4 20 4 28 0l6-20 6 20c8 4 18 4 28 0l-6-34c-18 8-38 8-56 0Z" fill={c} />
  ),
} as const;

const ITEMS = {
  none: () => null,
  "laptop": (_: string, stroke: string) => (
    <g>
      <rect x="126" y="160" width="38" height="26" rx="4" fill="#dfe7f5" stroke={stroke} strokeWidth="3" />
      <path d="M120 188h50" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
      <path d="M136 170h18" stroke="#8aa4d6" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  "coffee": (_: string, stroke: string) => (
    <g>
      <path d="M136 168h22v18a10 10 0 0 1-20 0v-18Z" fill="#fff7ef" stroke={stroke} strokeWidth="3" />
      <path d="M158 172h6a6 6 0 0 1 0 12h-6" fill="none" stroke={stroke} strokeWidth="3" />
    </g>
  ),
  "phone": (_: string, stroke: string) => (
    <rect x="140" y="162" width="16" height="28" rx="4" fill="#d8d5ff" stroke={stroke} strokeWidth="3" />
  ),
} as const;

const GLASSES = {
  none: () => null,
  "round": (stroke: string) => (
    <g fill="none" stroke={stroke} strokeWidth="3">
      <circle cx="95" cy="112" r="10" /><circle cx="121" cy="112" r="10" /><path d="M105 112h6" />
    </g>
  ),
  "soft-square": (stroke: string) => (
    <g fill="none" stroke={stroke} strokeWidth="3">
      <rect x="84" y="104" width="20" height="16" rx="6" /><rect x="112" y="104" width="20" height="16" rx="6" /><path d="M104 112h8" />
    </g>
  ),
} as const;

export const HUMATION_HEADS = Object.keys(HEADS);
export const HUMATION_BODIES = Object.keys(BODIES);
export const HUMATION_BOTTOMS = Object.keys(BOTTOMS);
export const HUMATION_ITEMS = Object.keys(ITEMS);
export const HUMATION_GLASSES = Object.keys(GLASSES);

export function HumationAvatar({ config, size = 132, className = "" }: Props) {
  const c = normalizeHumation(config);
  const uid = useId().replace(/:/g, "");
  const bg = `hum-bg-${uid}`;
  const head = (HEADS as any)[c.selections.head] || HEADS["fluffy-bob"];
  const body = (BODIES as any)[c.selections.body] || BODIES["cropped-shirt"];
  const bottom = (BOTTOMS as any)[c.selections.bottom] || BOTTOMS["wide-pants"];
  const item = (ITEMS as any)[c.selections.item] || ITEMS.none;
  const glasses = (GLASSES as any)[c.selections.glasses] || GLASSES.none;
  const skin = c.colors.skin;
  const stroke = c.colors.stroke;

  return (
    <span className={`doodle-avatar humation-avatar ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 216 260" role="presentation">
        <defs>
          <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="200" height="244" rx="38" fill={`url(#${bg})`} />
        <circle cx="164" cy="52" r="26" fill="rgba(255,255,255,.18)" />
        <circle cx="46" cy="210" r="34" fill="rgba(255,255,255,.12)" />
        {/* body */}
        {bottom(c.colors.bottom)}
        {body(c.colors.clothes)}
        {/* neck */}
        <path d="M98 132h20v24c-6 8-14 8-20 0Z" fill={skin} stroke={stroke} strokeWidth="3" />
        {/* head/face */}
        <g>
          <ellipse cx="108" cy="102" rx="36" ry="40" fill={skin} stroke={stroke} strokeWidth="3.5" />
          {head(c.colors.hair, skin)}
          {/* face */}
          <path d="M96 116c6 6 18 6 24 0" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <circle cx="96" cy="104" r="3.2" fill={stroke} />
          <circle cx="120" cy="104" r="3.2" fill={stroke} />
          <path d="M89 94c4-3 9-3 14 0M113 94c5-3 10-3 14 0" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M107 104c0 6-1 10-4 12" fill="none" stroke="rgba(0,0,0,.22)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="88" cy="116" r="4" fill="#ff9bb4" opacity=".45" />
          <circle cx="128" cy="116" r="4" fill="#ff9bb4" opacity=".45" />
          {glasses(stroke)}
        </g>
        {/* arms */}
        <path d="M78 156c-10 10-18 24-20 38" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        <path d="M138 156c10 10 18 24 20 38" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        <circle cx="58" cy="196" r="5" fill={skin} stroke={stroke} strokeWidth="2.5" />
        <circle cx="158" cy="196" r="5" fill={skin} stroke={stroke} strokeWidth="2.5" />
        {item(c.colors.clothes, stroke)}
      </svg>
    </span>
  );
}
