import { Download, Sparkles, X } from "lucide-react";
import { haptic, type Language } from "../../lib/store";
import { t } from "../../lib/i18n";
import type { UpdateInfo } from "../../lib/update";

export function UpdateModal({ lang, current, info, onLater, onUpdate }: {
  lang: Language;
  current: string;
  info: UpdateInfo;
  onLater: () => void;
  onUpdate: () => void;
}) {
  return (
    <div className="update-overlay" role="presentation" onClick={onLater}>
      <div
        className="update-card glass-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t(lang, "update.title")}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="update-close"
          aria-label={t(lang, "common.close")}
          onClick={() => { haptic(6); onLater(); }}
        >
          <X size={18} />
        </button>
        <div className="update-badge" aria-hidden="true"><Sparkles size={26} /></div>
        <p className="eyebrow">{t(lang, "update.title")}</p>
        <h2 className="update-title">{t(lang, "update.sub")}</h2>
        <p className="update-version mono">v{current} → v{info.version}</p>
        <p className="update-msg">{t(lang, "update.message", { version: info.version, current })}</p>
        <div className="update-notes">
          <strong>{t(lang, "update.notesTitle")}</strong>
          <p>{info.notes || t(lang, "update.notesFallback")}</p>
        </div>
        <div className="update-actions">
          <button className="pill ghost" onClick={() => { haptic(6); onLater(); }}>
            {t(lang, "update.later")}
          </button>
          <button className="pill primary with-icon" onClick={onUpdate}>
            <Download size={16} /> {t(lang, "update.now")}
          </button>
        </div>
      </div>
    </div>
  );
}
