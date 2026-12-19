import { AlertTriangle, CheckCircle2, ExternalLink, Loader2, ShieldAlert, SlidersHorizontal } from "lucide-react";
import { t, type TranslationKey } from "../../lib/i18n";
import type { Language } from "../../lib/store";
import { FALLBACK_UPDATE_URL } from "../../lib/update";
import type { UpdateInstaller } from "../../lib/useUpdateInstaller";

function errorKey(error: string | null): TranslationKey {
  switch (error) {
    case "INVALID_APK":
      return "update.errorApk";
    case "INVALID_URL":
      return "update.errorUrl";
    case "INSTALL_FAILED":
      return "update.errorInstall";
    default:
      return "update.error";
  }
}

function megabytes(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1);
}

/** Progress / permission / installer / error feedback for the in-app updater. */
export function UpdateInstallStatus({ lang, install, url }: {
  lang: Language;
  install: UpdateInstaller;
  url?: string;
}) {
  if (install.phase === "idle") return null;
  const target = (url || "").trim() || FALLBACK_UPDATE_URL;

  if (install.phase === "downloading") {
    const percent = Math.max(0, Math.min(100, Math.round(install.percent)));
    return (
      <div className="update-status" role="status" aria-live="polite">
        <div className="update-progress">
          <div className="update-progress-top">
            <span className="with-icon"><Loader2 size={15} className="spin" /> {t(lang, "update.downloading")}</span>
            <strong className="mono">{percent}%</strong>
          </div>
          <div className="progress-track update-progress-track">
            <span className="progress-fill" style={{ width: `${Math.max(4, percent)}%` }} />
          </div>
          {install.total > 0 && (
            <p className="muted hint-text update-progress-size">
              {t(lang, "update.downloadingSize", {
                loaded: megabytes(install.loaded),
                total: megabytes(install.total),
              })}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (install.phase === "permission") {
    return (
      <div className="update-status" role="status">
        <div className="notice warn-notice update-notice">
          <ShieldAlert size={16} />
          <div>
            <strong>{t(lang, "update.permissionTitle")}</strong>
            <p>{t(lang, "update.permissionBody")}</p>
          </div>
        </div>
        <div className="update-status-actions">
          <button className="pill primary with-icon" type="button" onClick={install.openSettings}>
            <SlidersHorizontal size={15} /> {t(lang, "update.openSettings")}
          </button>
          <button className="pill ghost with-icon" type="button" onClick={() => install.browser(target)}>
            <ExternalLink size={15} /> {t(lang, "update.browser")}
          </button>
        </div>
      </div>
    );
  }

  if (install.phase === "installer") {
    return (
      <div className="update-status" role="status" aria-live="polite">
        <div className="notice update-available update-notice">
          <CheckCircle2 size={16} />
          <div>
            <strong>{t(lang, "update.installerTitle")}</strong>
            <p>{t(lang, "update.installer")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (install.phase === "error") {
    return (
      <div className="update-status" role="status">
        <div className="notice warn-notice update-notice">
          <AlertTriangle size={16} />
          <span>{t(lang, errorKey(install.error))}</span>
        </div>
        <div className="update-status-actions">
          <button className="pill ghost with-icon" type="button" onClick={() => install.browser(target)}>
            <ExternalLink size={15} /> {t(lang, "update.browser")}
          </button>
        </div>
      </div>
    );
  }

  return null;
}
