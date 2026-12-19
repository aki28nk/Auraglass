import { useCallback, useEffect, useRef, useState } from "react";
import {
  getInstallPermission, installUpdateNatively, isNativeApp, openExternal,
  openInstallSettings,
  type DownloadProgress, type InstallErrorCode,
} from "./update";

export type InstallPhase = "idle" | "downloading" | "permission" | "installer" | "error";

export type UpdateInstallState = {
  phase: InstallPhase;
  percent: number;
  loaded: number;
  total: number;
  error: InstallErrorCode | null;
};

const INITIAL: UpdateInstallState = { phase: "idle", percent: 0, loaded: 0, total: 0, error: null };

/**
 * Drives the in-app updater: checks Android's install permission, downloads the
 * APK in the native shell, reports progress and opens the system package installer.
 * When the user goes to Android settings to grant "Install unknown apps", the
 * download resumes automatically as soon as they come back to the app.
 */
export function useUpdateInstaller() {
  const [state, setState] = useState<UpdateInstallState>(INITIAL);
  const pending = useRef<{ url: string; version: string } | null>(null);
  const busy = useRef(false);

  const run = useCallback(async (url: string, version: string) => {
    if (busy.current) return;
    busy.current = true;
    pending.current = null;
    setState({ ...INITIAL, phase: "downloading" });
    const onProgress = (p: DownloadProgress) => {
      setState((s) => (s.phase === "downloading"
        ? { ...s, percent: p.percent, loaded: p.loaded, total: p.total }
        : s));
    };
    const result = await installUpdateNatively(url, version, onProgress);
    busy.current = false;
    if (result.ok) {
      setState((s) => ({ ...s, phase: "installer", percent: 100 }));
      return;
    }
    if (result.code === "PERMISSION_REQUIRED") {
      pending.current = { url, version };
      setState({ ...INITIAL, phase: "permission" });
      void openInstallSettings();
      return;
    }
    setState((s) => ({ ...s, phase: "error", error: result.code }));
  }, []);

  const start = useCallback(async (url: string, version: string) => {
    if (busy.current) return;
    if (!isNativeApp()) {
      openExternal(url);
      return;
    }
    const permission = await getInstallPermission();
    if (permission === "unavailable") {
      setState({ ...INITIAL, phase: "error", error: "UNAVAILABLE" });
      return;
    }
    if (permission === "denied") {
      pending.current = { url, version };
      setState({ ...INITIAL, phase: "permission" });
      void openInstallSettings();
      return;
    }
    await run(url, version);
  }, [run]);

  // Resume the download when the user returns from Android's permission screen.
  useEffect(() => {
    const onVisible = async () => {
      if (document.visibilityState !== "visible") return;
      const target = pending.current;
      if (!target || busy.current) return;
      const permission = await getInstallPermission();
      if (permission === "granted") {
        pending.current = null;
        void run(target.url, target.version);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [run]);

  const reset = useCallback(() => {
    if (busy.current) return;
    pending.current = null;
    setState(INITIAL);
  }, []);

  const openSettings = useCallback(() => {
    void openInstallSettings();
  }, []);

  const browser = useCallback((url: string) => {
    openExternal(url);
  }, []);

  return { ...state, busy: state.phase === "downloading", start, reset, openSettings, browser };
}

export type UpdateInstaller = ReturnType<typeof useUpdateInstaller>;
