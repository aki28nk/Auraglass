import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";

export type UpdateInfo = {
  version: string;
  notes?: string;
  url?: string;
};

export type DownloadProgress = {
  loaded: number;
  total: number;
  percent: number;
};

export type InstallErrorCode =
  | "PERMISSION_REQUIRED"
  | "INVALID_URL"
  | "INVALID_APK"
  | "INSTALL_FAILED"
  | "DOWNLOAD_FAILED"
  | "NOT_NATIVE"
  | "UNAVAILABLE"
  | "UNKNOWN";

export type InstallPermission = "granted" | "denied" | "unavailable";

export type InstallResult =
  | { ok: true }
  | { ok: false; code: InstallErrorCode; message: string };

type AppUpdaterPlugin = {
  canInstall(): Promise<{ granted: boolean }>;
  openInstallSettings(): Promise<void>;
  downloadAndInstall(options: { url: string; fileName: string }): Promise<{ launched: boolean; fileName?: string }>;
  addListener(
    eventName: "downloadProgress",
    listenerFunc: (data: DownloadProgress) => void,
  ): Promise<PluginListenerHandle>;
};

const AppUpdater = registerPlugin<AppUpdaterPlugin>("AppUpdater");

/** Always points at the newest published APK attached to the latest GitHub Release. */
export const FALLBACK_UPDATE_URL =
  "https://github.com/aki28nk/Auraglass/releases/latest/download/akitoolkit-debug.apk";
export const RELEASES_PAGE_URL = "https://github.com/aki28nk/Auraglass/releases/latest";

const VERSION_URLS = [
  "https://raw.githubusercontent.com/aki28nk/Auraglass/main/version.json",
  "https://cdn.jsdelivr.net/gh/aki28nk/Auraglass@main/version.json",
];

/** Checks the repository version manifest. Returns null when offline or unavailable. */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  for (const base of VERSION_URLS) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`${base}?t=${Date.now()}`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (data && typeof data.version === "string" && data.version.trim()) {
        return {
          version: String(data.version).trim().replace(/^v/i, ""),
          notes: typeof data.notes === "string" ? data.notes : "",
          url: typeof data.url === "string" && data.url.trim() ? data.url.trim() : FALLBACK_UPDATE_URL,
        };
      }
    } catch {
      // Try the next mirror.
    } finally {
      window.clearTimeout(timer);
    }
  }
  return null;
}

/** True when running inside the Capacitor Android/iOS shell rather than a browser tab. */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/**
 * Whether Android allows AkiToolkit to hand an APK to the package installer.
 * "unavailable" means the native updater plugin is not present in this build.
 */
export async function getInstallPermission(): Promise<InstallPermission> {
  if (!isNativeApp()) return "unavailable";
  try {
    const res = await AppUpdater.canInstall();
    return res?.granted ? "granted" : "denied";
  } catch {
    return "unavailable";
  }
}

/** True when the native shell can hand APKs to the system package installer. */
export async function canInstallNatively(): Promise<boolean> {
  return (await getInstallPermission()) === "granted";
}

/** Opens Android's "Install unknown apps" screen for AkiToolkit. */
export async function openInstallSettings(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await AppUpdater.openInstallSettings();
  } catch {
    // ignore; the UI keeps the manual instruction visible
  }
}

/**
 * Downloads the update APK inside the native shell and launches Android's
 * package installer for it. Progress is reported as bytes/percent.
 */
export async function installUpdateNatively(
  url: string,
  version: string,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<InstallResult> {
  if (!isNativeApp()) {
    return { ok: false, code: "NOT_NATIVE", message: "Native in-app updates are only available in the AkiToolkit app." };
  }
  const target = (url || "").trim() || FALLBACK_UPDATE_URL;
  let listener: PluginListenerHandle | null = null;
  try {
    const permission = await AppUpdater.canInstall();
    if (!permission?.granted) {
      return { ok: false, code: "PERMISSION_REQUIRED", message: "Install permission is required." };
    }
    if (onProgress) {
      listener = await AppUpdater.addListener("downloadProgress", (data) => {
        onProgress({
          loaded: Number(data?.loaded) || 0,
          total: Number(data?.total) || 0,
          percent: Math.max(0, Math.min(100, Number(data?.percent) || 0)),
        });
      });
    }
    const safeVersion = String(version || "").replace(/[^0-9A-Za-z._-]/g, "") || "latest";
    await AppUpdater.downloadAndInstall({ url: target, fileName: `akitoolkit-${safeVersion}.apk` });
    return { ok: true };
  } catch (err) {
    const raw = err as { code?: unknown; message?: unknown } | null;
    const rawCode = typeof raw?.code === "string" ? raw.code : "";
    const message = typeof raw?.message === "string" ? raw.message : "";
    const code = rawCode || (/permission/i.test(message) ? "PERMISSION_REQUIRED" : (/valid|apk/i.test(message) ? "INVALID_APK" : ""));
    if (code === "PERMISSION_REQUIRED") return { ok: false, code: "PERMISSION_REQUIRED", message };
    if (code === "INVALID_URL") return { ok: false, code: "INVALID_URL", message };
    if (code === "INVALID_APK") return { ok: false, code: "INVALID_APK", message };
    if (code === "INSTALL_FAILED" || code === "NO_ACTIVITY") return { ok: false, code: "INSTALL_FAILED", message };
    if (code === "DOWNLOAD_FAILED") return { ok: false, code: "DOWNLOAD_FAILED", message };
    if (code === "UNAVAILABLE" || code === "NOT_NATIVE") return { ok: false, code: "UNAVAILABLE", message };
    return { ok: false, code: "UNKNOWN", message };
  } finally {
    try {
      await listener?.remove();
    } catch {
      // ignore
    }
  }
}

/**
 * Opens a download/update page outside the app.
 *
 * `window.open()` is not bridged in Capacitor's Android WebView (it silently returns
 * null), which is why "Update now" used to do nothing on the phone. A top-level
 * navigation to an external host is intercepted by Capacitor's WebViewClient and
 * handed to Android's system browser (ACTION_VIEW), so native shells use that path.
 * In a normal browser we still open a new tab with window.open().
 */
export function openExternal(url: string) {
  const target = (url || "").trim() || FALLBACK_UPDATE_URL;

  if (isNativeApp()) {
    try {
      window.location.href = target;
      return;
    } catch {
      // fall through to the browser path below
    }
  }

  try {
    const win = window.open(target, "_blank", "noopener,noreferrer");
    if (win) return;
  } catch {
    // ignore
  }
  try {
    window.location.assign(target);
  } catch {
    // ignore
  }
}
