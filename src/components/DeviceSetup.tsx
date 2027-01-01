"use client";
import { useEffect } from "react";
import { listenForInstallPrompt, requestPersistentStorage } from "@/lib/device";
import { colourStatusBar } from "@/lib/theme";

export function DeviceSetup() {
  useEffect(() => {
    colourStatusBar();
    listenForInstallPrompt();
    requestPersistentStorage();
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
