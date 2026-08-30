"use client";

import { useState } from "react";
import { AccountCheckButton } from "@/components/customers/account-check-button";
import { Button } from "@/components/ui/button";

/** Surfaces account-link and measurement share CTAs on customer detail. */
export function FashionistaSocialPanel({
  customerId,
  linkedUserId,
}: {
  customerId: string;
  linkedUserId?: string | null;
}) {
  const [message, setMessage] = useState("");
  const [pendingUserId, setPendingUserId] = useState("");

  async function activateLink() {
    setMessage("");
    try {
      const response = await fetch(`/api/v1/customers/${customerId}/account-link`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ customerUserId: pendingUserId }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not link account.");
      setMessage("Account linked. You can request measurement shares.");
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not link account.");
    }
  }

  async function requestShare(measurementSetId: string) {
    setMessage("");
    try {
      const response = await fetch("/api/v1/measurements/share/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ customerId, measurementSetId }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not request share.");
      setMessage("Share request sent to the customer.");
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not request share.");
    }
  }

  return (
    <section className="card stack">
      <h2 className="subtitle">Fashionista Social</h2>
      <AccountCheckButton customerId={customerId} />
      {linkedUserId ? (
        <p className="muted">Linked to account {linkedUserId.slice(0, 8)}…</p>
      ) : (
        <div className="stack">
          <label className="field">
            Customer user id to link
            <input
              value={pendingUserId}
              onChange={(event) => setPendingUserId(event.target.value)}
              placeholder="Paste matched user id"
            />
          </label>
          <Button variant="secondary" onClick={activateLink} disabled={!pendingUserId}>
            Activate account link
          </Button>
        </div>
      )}
      <label className="field">
        Request share for measurement set id
        <input id="share-set-id" placeholder="Measurement set UUID" />
      </label>
      <Button
        variant="secondary"
        onClick={() => {
          const input = document.getElementById("share-set-id") as HTMLInputElement | null;
          if (input?.value) void requestShare(input.value);
        }}
      >
        Request measurement share
      </Button>
      {message && <p className="muted">{message}</p>}
    </section>
  );
}
