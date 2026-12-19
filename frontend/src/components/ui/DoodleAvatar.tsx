import { useId } from "react";
import { normalizeAvatar, type AvatarConfig, type AvatarFace, type AvatarHair } from "../../lib/store";

const INK = "#2b2331";
const LINE = { stroke: INK, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const FACE_PATHS: Record<AvatarFace, string> = {
  oval: "M100 54 C128 54 146 76 146 108 C146 141 126 163 100 163 C74 163 54 141 54 108 C54 76 72 54 100 54Z",
  round: "M100 55 C134 55 153 79 153 111 C153 143 130 165 100 165 C70 165 47 143 47 111 C47 79 66 55 100 55Z",
  square: "M74 56 H126 Q146 56 146 78 V134 Q146 159 122 163 H78 Q54 159 54 134 V78 Q54 56 74 56Z",
  heart: "M100 54 C76 54 54 70 54 100 C54 133 78 156 100 170 C122 156 146 133 146 100 C146 70 124 54 100 54Z",
};

const FRINGE_PATHS: Partial<Record<AvatarHair, string>> = {
  short: "M56 100 C54 66 74 48 100 48 C126 48 146 66 144 100 C132 82 118 78 100 84 C82 78 68 82 56 100Z",
  bob: "M54 102 C52 66 74 46 100 46 C126 46 148 66 146 102 C132 84 118 80 100 86 C82 80 68 84 54 102Z",
  bun: "M58 98 C58 66 76 50 100 50 C124 50 142 66 142 98 C130 84 116 80 100 86 C84 80 70 84 58 98Z",
  long: "M56 98 C56 64 76 47 100 47 C124 47 144 64 144 98 C130 82 116 78 100 85 C84 78 70 82 56 98Z",
  spiky: "M55 99 L68 53 L83 69 L100 43 L117 69 L132 53 L145 99 C130 84 116 79 100 85 C84 79 70 84 55 99Z",
};

function HairBack({ hair, color }: { hair: AvatarHair; color: string }) {
  if (hair === "long") {
    return (
      <g>
        <path d="M52 108 C42 64 64 41 100 41 C136 41 158 64 148 108 L159 174 C144 181 132 168 128 153 L72 153 C68 168 56 181 41 174Z" fill={color} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M58 126 C52 145 50 158 45 169 M142 126 C148 145 150 158 155 169" fill="none" {...LINE} strokeWidth="3" opacity=".45" />
      </g>
    );
  }
  if (hair === "bob") {
    return (
      <path d="M54 103 C54 67 74 47 100 47 C126 47 146 67 146 103 L151 148 Q151 161 137 161 L63 161 Q49 161 49 148Z" fill={color} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
    );
  }
  if (hair === "bun") {
    return (
      <g>
        <circle cx="100" cy="41" r="18" fill={color} stroke={INK} strokeWidth="5" />
        <path d="M88 35 Q100 27 113 36" fill="none" {...LINE} strokeWidth="3" opacity=".5" />
        <path d="M58 102 C55 68 75 48 100 48 C125 48 145 68 142 102 C131 82 118 77 100 83 C82 77 69 82 58 102Z" fill={color} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      </g>
    );
  }
  if (hair === "curly") {
    const curls: Array<[number, number, number]> = [
      [64, 76, 16], [81, 55, 17], [100, 49, 17], [119, 55, 17], [136, 76, 16],
      [56, 96, 14], [144, 96, 14], [57, 117, 13], [143, 117, 13],
    ];
    return (
      <g>
        {curls.map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={color} stroke={INK} strokeWidth="5" />
        ))}
        <path d="M80 58 Q88 51 95 56 M108 55 Q116 51 122 59" fill="none" {...LINE} strokeWidth="3" opacity=".45" />
      </g>
    );
  }
  if (hair === "spiky") {
    return <path d={FRINGE_PATHS.spiky} fill={color} stroke={INK} strokeWidth="5" strokeLinejoin="round" />;
  }
  return null;
}

function HairFront({ hair, color }: { hair: AvatarHair; color: string }) {
  const fringe = FRINGE_PATHS[hair];
  if (!fringe) return null;
  if (hair === "spiky") return null;
  return (
    <g>
      <path d={fringe} fill={color} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M76 72 Q84 66 92 72 M108 72 Q116 66 124 72" fill="none" {...LINE} strokeWidth="3" opacity=".4" />
    </g>
  );
}

export function DoodleAvatar({ avatar, size = 112, className = "" }: {
  avatar: AvatarConfig | undefined;
  size?: number;
  className?: string;
}) {
  const a = normalizeAvatar(avatar);
  const uid = useId().replace(/:/g, "");
  const gradientId = `doodle-bg-${uid}`;
  const facePath = FACE_PATHS[a.face];
  const showEars = a.hair !== "long" && a.hair !== "bob";
  const feminine = a.gender === "feminine";
  const masculine = a.gender === "masculine";
  const browWidth = feminine ? 3.4 : masculine ? 5.6 : 4.4;
  const mouth = feminine
    ? "M88 137 Q100 150 112 137 Q100 144 88 137Z"
    : "M88 139 Q100 148 112 139";

  return (
    <span className={`doodle-avatar ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 200 200" role="presentation">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.88" />
            <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="98" fill={`url(#${gradientId})`} />
        <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="2.5" strokeDasharray="4 9" strokeLinecap="round" />
        <path d="M24 62 Q32 50 44 45 M170 146 Q160 160 146 166" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="4" strokeLinecap="round" />

        {/* shoulders + neck */}
        <path d="M34 200 C40 175 66 166 100 166 C134 166 160 175 166 200Z" fill="rgba(255,255,255,.9)" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M86 143 H114 V171 Q100 184 86 171Z" fill={a.skin} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M86 153 Q100 160 114 153" fill="none" {...LINE} strokeWidth="3" opacity=".22" />

        {/* hair behind face, ears, face */}
        <HairBack hair={a.hair} color={a.hairColor} />
        {showEars ? (
          <>
            <ellipse cx="53" cy="111" rx="10" ry="13" fill={a.skin} stroke={INK} strokeWidth="5" />
            <ellipse cx="147" cy="111" rx="10" ry="13" fill={a.skin} stroke={INK} strokeWidth="5" />
            <path d="M50 109 Q55 112 53 117 M150 109 Q145 112 147 117" fill="none" {...LINE} strokeWidth="3" opacity=".45" />
          </>
        ) : null}
        <path d={facePath} fill={a.skin} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
        <path d="M100 154 Q110 160 120 154" fill="none" {...LINE} strokeWidth="3" opacity=".25" />

        <HairFront hair={a.hair} color={a.hairColor} />

        {/* blush */}
        <ellipse cx="72" cy="128" rx="11" ry="6" fill="#eb7e8d" opacity=".28" />
        <ellipse cx="128" cy="128" rx="11" ry="6" fill="#eb7e8d" opacity=".28" />

        {/* eyebrows */}
        <path d="M68 96 Q78 90 88 96 M112 96 Q122 90 132 96" fill="none" {...LINE} strokeWidth={browWidth} />
        {feminine ? (
          <path d="M67 112 L61 108 M133 112 L139 108" fill="none" {...LINE} strokeWidth="3" />
        ) : null}

        {/* eyes */}
        <ellipse cx="78" cy="110" rx="5.2" ry="6.2" fill={INK} />
        <ellipse cx="122" cy="110" rx="5.2" ry="6.2" fill={INK} />
        <circle cx="79.7" cy="107.8" r="1.8" fill="white" />
        <circle cx="123.7" cy="107.8" r="1.8" fill="white" />

        {/* nose + mouth */}
        <path d="M100 114 Q95 123 101 125" fill="none" {...LINE} strokeWidth="3.5" />
        <path d={mouth} fill={feminine ? "#c95d6b" : "none"} stroke={INK} strokeWidth={feminine ? 4 : 4.5} />
        {feminine ? <path d="M93 143 Q100 147 107 143" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2.5" strokeLinecap="round" /> : null}

        {/* glasses */}
        {a.glasses === "round" ? (
          <g fill="rgba(255,255,255,.22)" stroke={INK} strokeWidth="4">
            <circle cx="78" cy="110" r="17" />
            <circle cx="122" cy="110" r="17" />
            <path d="M95 108 Q100 102 105 108 M61 109 L53 105 M139 109 L147 105" fill="none" />
          </g>
        ) : null}
        {a.glasses === "square" ? (
          <g fill="rgba(255,255,255,.22)" stroke={INK} strokeWidth="4">
            <rect x="61" y="95" width="34" height="29" rx="8" />
            <rect x="105" y="95" width="34" height="29" rx="8" />
            <path d="M95 108 H105 M61 108 L53 104 M139 108 L147 104" fill="none" />
          </g>
        ) : null}
        {a.glasses === "sun" ? (
          <g stroke={INK} strokeWidth="4">
            <rect x="60" y="95" width="35" height="28" rx="10" fill="#24202d" />
            <rect x="105" y="95" width="35" height="28" rx="10" fill="#24202d" />
            <path d="M95 107 H105 M60 107 L52 103 M140 107 L148 103" fill="none" />
            <path d="M67 102 L77 100 M112 102 L122 100" stroke="rgba(255,255,255,.65)" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : null}

        {/* accessory */}
        {a.accessory === "earrings" ? (
          <g fill="#f6bf4f" stroke={INK} strokeWidth="3.5">
            <circle cx="52" cy="129" r="6.5" />
            <circle cx="148" cy="129" r="6.5" />
          </g>
        ) : null}
        {a.accessory === "cap" ? (
          <g>
            <path d="M52 82 C52 44 74 27 100 27 C126 27 148 44 148 82Z" fill="var(--accent-3, #b795cf)" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
            <path d="M100 28 V81" fill="none" {...LINE} strokeWidth="3" opacity=".25" />
            <path d="M45 82 Q100 69 159 84 Q166 92 153 93 L48 89Z" fill="var(--accent)" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
            <circle cx="100" cy="48" r="9" fill="rgba(255,255,255,.55)" stroke={INK} strokeWidth="3.5" />
            <path d="M100 43 L102 47 L106 48 L103 51 L104 55 L100 53 L96 55 L97 51 L94 48 L98 47Z" fill={INK} />
          </g>
        ) : null}
        {a.accessory === "headphones" ? (
          <g>
            <path d="M54 106 C54 44 146 44 146 106" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
            <path d="M54 104 C56 51 144 51 146 104" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
            <rect x="39" y="92" width="20" height="36" rx="9" fill="var(--accent)" stroke={INK} strokeWidth="5" />
            <rect x="141" y="92" width="20" height="36" rx="9" fill="var(--accent)" stroke={INK} strokeWidth="5" />
            <path d="M47 100 V120 M153 100 V120" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
    </span>
  );
}
