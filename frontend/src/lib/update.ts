export type UpdateInfo = {
  version: string;
  notes?: string;
  url?: string;
};

export const FALLBACK_UPDATE_URL = "https://github.com/aki28nk/Auraglass/actions/workflows/android-debug-apk.yml";

const VERSION_URLS = [
  "https://raw.githubusercontent.com/aki28nk/Auraglass/main/version.json",
  "https://cdn.jsdelivr.net/gh/aki28nk/Auraglass@main/version.json",
];

/** Checks the repository version manifest. Returns null when offline or unavailable. */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  for (const base of VERSION_URLS) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 6000);
      const res = await fetch(`${base}?t=${Date.now()}`, { cache: "no-store", signal: controller.signal });
      window.clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json();
      if (data && typeof data.version === "string") {
        return {
          version: String(data.version).replace(/^v/i, ""),
          notes: typeof data.notes === "string" ? data.notes : "",
          url: typeof data.url === "string" ? data.url : "",
        };
      }
    } catch {
      // Try the next mirror.
    }
  }
  return null;
}

/** Opens a download/update page outside the app when possible. */
export function openExternal(url: string) {
  const target = url || FALLBACK_UPDATE_URL;
  try {
    const win = window.open(target, "_system");
    if (!win) window.open(target, "_blank");
  } catch {
    try {
      window.location.href = target;
    } catch {
      // ignore
    }
  }
}
