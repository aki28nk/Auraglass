import { Capacitor } from "@capacitor/core";

export type UpdateInfo = {
  version: string;
  notes?: string;
  url?: string;
};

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

  let native = false;
  try {
    native = Capacitor.isNativePlatform();
  } catch {
    native = false;
  }

  if (native) {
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
