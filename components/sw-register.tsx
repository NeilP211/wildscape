"use client";

import { useEffect } from "react";

/** Registers the service worker in production for an installable, offline-capable
 *  PWA. Skipped in development to avoid stale caching during local work. */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* registration failures are non-fatal */
    });
  }, []);
  return null;
}
