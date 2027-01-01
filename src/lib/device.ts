"use client";
// Optional browser features. Each one does nothing where it isn't supported.
import { useEffect, useSyncExternalStore } from "react";

/** Asks the browser not to clear saved data when space runs low. */
export function requestPersistentStorage() {
  void navigator.storage?.persist?.().catch(() => {});
}

export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let stopped = false;
    const acquire = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (stopped) void next.release();
        else lock = next;
      } catch {
        // Refused, for example in low power mode.
      }
    };
    void acquire();
    // The browser drops the lock whenever the page is hidden.
    document.addEventListener("visibilitychange", acquire);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", acquire);
      void lock?.release();
    };
  }, [active]);
}

type InstallPromptEvent = Event & { prompt(): Promise<unknown> };

let installPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function listenForInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    notify();
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** A function that opens the browser's install dialog, or null if it can't be opened. */
export function useInstallPrompt() {
  const event = useSyncExternalStore(subscribe, () => installPrompt, () => null);
  return event && (() => void event.prompt());
}

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const useIsInstalled = () => useSyncExternalStore(subscribe, isInstalled, () => true);
