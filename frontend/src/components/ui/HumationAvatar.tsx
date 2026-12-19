import { Avatar } from "@humation/react";
import { humation1 } from "@humation/assets-humation-1";
import { normalizeHumation, type HumationConfig } from "../../lib/store";

type Props = { config: HumationConfig | undefined; size?: number; className?: string };

export const HUMATION_SLOTS = ["head", "body", "bottom", "item", "glasses"] as const;

type HumationPart = { value: string; label: string };

// Part ids and human-readable names are both resolvable by the Humation engine,
// so expose the names (labels) as values for the pickers.
const HUMATION_PARTS: Record<string, HumationPart[]> = {};
for (const slot of HUMATION_SLOTS) {
  HUMATION_PARTS[slot] = humation1.parts
    .filter((p) => p.selectionSlot === slot && !p.deprecated)
    .map((p) => ({ value: p.name || p.id, label: p.name || p.id }));
}

export const HUMATION_HEADS: string[] = HUMATION_PARTS.head.map((p) => p.value);
export const HUMATION_BODIES: string[] = HUMATION_PARTS.body.map((p) => p.value);
export const HUMATION_BOTTOMS: string[] = HUMATION_PARTS.bottom.map((p) => p.value);
export const HUMATION_ITEMS: string[] = HUMATION_PARTS.item.map((p) => p.value);
export const HUMATION_GLASSES: string[] = HUMATION_PARTS.glasses.map((p) => p.value);

const KNOWN_VALUES = new Set<string>();
for (const slot of HUMATION_SLOTS) {
  for (const part of humation1.parts) {
    if (part.selectionSlot === slot && !part.deprecated) {
      KNOWN_VALUES.add(part.id);
      if (part.name) KNOWN_VALUES.add(part.name);
    }
  }
}

/** Old/custom selection values are replaced by the manifest defaults so the real engine can render them. */
function sanitizeSelections(config: HumationConfig): Record<string, string> {
  const sel: Record<string, string> = {};
  for (const slot of HUMATION_SLOTS) {
    const value = config.selections[slot];
    sel[slot] = KNOWN_VALUES.has(value) ? value : humation1.defaults.selections[slot];
  }
  return sel;
}

export function HumationAvatar({ config, size = 132, className = "" }: Props) {
  const c = normalizeHumation(config);
  const selections = sanitizeSelections(c);
  return (
    <span className={`doodle-avatar humation-avatar ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <Avatar
        assets={humation1}
        selections={selections}
        colors={{
          stroke: c.colors.stroke,
          hair: c.colors.hair,
          skin: c.colors.skin,
          clothes: c.colors.clothes,
          bottom: c.colors.bottom,
        }}
        background={c.background}
        size={size}
        title="AkiToolkit Humation avatar"
      />
    </span>
  );
}
