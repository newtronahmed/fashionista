"use client";

import { useEffect, useState } from "react";
import { PushOptIn } from "@/components/notifications/push-opt-in";
import { Button } from "@/components/ui/button";

/** Notification preference toggles and push opt-in. */
export default function NotificationPreferencesPage() {
  const [prefs, setPrefs] = useState({
    orderStagePush: true,
    measurementPush: true,
    paymentPush: true,
    socialPush: true,
    reminderPush: true,
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    void fetch("/api/v1/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.preferences) {
          setPrefs({
            orderStagePush: data.preferences.orderStagePush,
            measurementPush: data.preferences.measurementPush,
            paymentPush: data.preferences.paymentPush,
            socialPush: data.preferences.socialPush,
            reminderPush: data.preferences.reminderPush,
          });
        }
      });
  }, []);

  async function save() {
    const response = await fetch("/api/v1/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(prefs),
    });
    setMessage(response.ok ? "Preferences saved." : "Could not save preferences.");
  }

  return (
    <main className="shell stack">
      <h1 className="title">Notification preferences</h1>
      <section className="card stack">
        {(
          [
            ["orderStagePush", "Order stage updates"],
            ["measurementPush", "Measurement shares"],
            ["paymentPush", "Payments"],
            ["socialPush", "Social activity"],
            ["reminderPush", "Due reminders"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="field">
            <span>
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })}
              />{" "}
              {label}
            </span>
          </label>
        ))}
        <Button onClick={save}>Save preferences</Button>
        {message && <p className="muted">{message}</p>}
      </section>
      <PushOptIn />
    </main>
  );
}
