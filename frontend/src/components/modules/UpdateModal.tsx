import { Download, Loader2, Sparkles, X } from "lucide-react";
import { haptic, type Language } from "../../lib/store";
import { t } from "../../lib/i18n";
import type { UpdateInfo } from "../../lib/update";
import { useUpdateInstaller } from "../../lib/useUpdateInstaller";
import { UpdateInstallStatus } from "../ui/UpdateInstallStatus";

export function UpdateModal({ lang, current, info, onLater }: {
  lang: Language;
  current: string;
  info: UpdateInfo;
  onLater: () => void;
}) {
  const install = useUpdateInstaller();
  const downloading = install.phase === "downloading";

  const dismiss = () => {
    if (downloading) return;
    install.reset();
    onLater();
  };

  const runUpdate = () => {
    haptic(10);
    void install.start(info.url || "", info.version);
  };

  return (
    <div
      className="update-overlay"
      role="presentation"
      onClick={dismiss}
    >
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
          disabled={downloading}
          onClick={() => { haptic(6); dismiss(); }}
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

        <UpdateInstallStatus lang={lang} install={install} url={info.url} />

        <div className="update-actions">
          {downloading ? (
            <span className="update-busy mono" role="status">
              <Loader2 size={15} className="spin" /> {t(lang, "update.downloading")}
            </span>
          ) : install.phase === "installer" ? (
            <button className="pill primary" type="button" onClick={() => { haptic(6); dismiss(); }}>
              {t(lang, "common.close")}
            </button>
          ) : (
            <>
              <button className="pill ghost" type="button" onClick={() => { haptic(6); dismiss(); }}>
                {t(lang, "update.later")}
              </button>
              <button className="pill primary with-icon" type="button" onClick={runUpdate}>
                <Download size={16} /> {install.phase === "error" || install.phase === "permission" ? t(lang, "update.retry") : t(lang, "update.now")}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
