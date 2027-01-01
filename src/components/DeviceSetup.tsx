"use client";
import { useEffect } from "react";
import { listenForInstallPrompt, requestPersistentStorage } from "@/lib/device";

export function DeviceSetup() {
  useEffect(() => {
    listenForInstallPrompt();
    requestPersistentStorage();
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
