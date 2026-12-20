import { useState } from "react";
import { X } from "lucide-react";
import { t } from "../../lib/i18n";
import type { Language } from "../../lib/store";
import { CHANGELOG } from "../../lib/changelog";

export function ChangelogBox({ lang, onClose }: { lang: Language; onClose: () => void }) {
  const [reachedEnd, setReachedEnd] = useState(false);
  return (
    <div
      className="update-overlay"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="update-card glass-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t(lang, "changelog.title")}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="update-close"
          aria-label={t(lang, "changelog.close")}
          onClick={onClose}
        >
          <X size={18} />
        </button>
        <p className="eyebrow">{t(lang, "changelog.title")}</p>
        <h2 className="update-title">{t(lang, "changelog.sub")}</h2>
        <div
          className="changelog-list"
          onScroll={(e) => {
            const el = e.currentTarget;
            if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setReachedEnd(true);
          }}
        >
          {CHANGELOG.map((entry) => (
            <div key={entry.version} className="changelog-entry">
              <strong className="mono">v{entry.version}</strong>
              <p>{entry.notes}</p>
            </div>
          ))}
        </div>
        {reachedEnd && (
          <p className="changelog-credits">Made with ☕ in Chennai · Nandri for exploring 🌿</p>
        )}
      </div>
    </div>
  );
}
