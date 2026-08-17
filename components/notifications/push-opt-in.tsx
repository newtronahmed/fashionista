"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Requests browser notification permission and stores a push subscription when possible. */
export function PushOptIn() {
  const [message, setMessage] = useState("");

  async function enable() {
    try {
      if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        setMessage("Push notifications are not supported in this browser.");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setMessage("Permission was not granted.");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager?.getSubscription();
      if (existing) {
        await fetch("/api/v1/push/subscribe", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            endpoint: existing.endpoint,
            keys: {
              p256dh: btoa(
                String.fromCharCode(...new Uint8Array(existing.getKey("p256dh")!)),
              ),
              auth: btoa(String.fromCharCode(...new Uint8Array(existing.getKey("auth")!))),
            },
          }),
        });
        setMessage("Push subscription saved.");
        return;
      }
      setMessage(
        "Permission granted. Configure VAPID keys to complete Web Push subscription.",
      );
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not enable push.");
    }
  }

  return (
    <section className="card stack">
      <h2 className="subtitle">Browser push</h2>
      <p className="muted">Get stage, payment, and measurement alerts on this device.</p>
      <Button variant="secondary" onClick={enable}>
        Enable browser notifications
      </Button>
      {message ? <p className="muted">{message}</p> : null}
    </section>
  );
}
