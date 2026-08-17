"use client";

import { useEffect, useState } from "react";

/** Slim safe-area banner shown only while the device is offline. */
export function OfflineNotice() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(typeof navigator !== "undefined" && !navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!offline) return null;

  return (
    <p className="offline-banner" role="status">
      You’re offline. Recent data stays available; stage, notes, and payments will sync later.
    </p>
  );
}
