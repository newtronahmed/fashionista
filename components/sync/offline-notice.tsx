"use client";

import { useEffect, useState } from "react";
import { CloudOff } from "lucide-react";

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
      <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
        <CloudOff size={16} aria-hidden />
        You&apos;re offline — showing saved activity
      </span>
      <button
        type="button"
        className="offline-banner__retry pressable"
        onClick={() => window.location.reload()}
      >
        Retry
      </button>
    </p>
  );
}
