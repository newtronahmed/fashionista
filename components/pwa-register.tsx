"use client";

import { useEffect } from "react";

/** Registers the service worker in supported production browsers. */
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registration failure is non-fatal; the network app remains usable.
      });
    }
  }, []);

  return null;
}
