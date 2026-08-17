"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type InboxItem = {
  share: { id: string; status: string };
  set: { label: string; unit: string };
  customerName: string;
};

/** Customer measurement share inbox with approve/decline/revoke actions. */
export default function CustomerMeasurementsPage() {
  const [items, setItems] = useState<InboxItem[]>([]);
  const [error, setError] = useState("");

  async function load() {
    // Server-rendered alternative would need a query endpoint; reuse share list via me-scoped helper route pattern.
    const response = await fetch("/api/v1/auth/me");
    if (!response.ok) {
      setError("Sign in as a customer to manage shares.");
      return;
    }
    const inbox = await fetch("/api/v1/measurements/inbox");
    if (!inbox.ok) {
      setError("Could not load share requests.");
      return;
    }
    const data = (await inbox.json()) as { items: InboxItem[] };
    setItems(data.items);
  }

  useEffect(() => {
    void load();
  }, []);

  async function respond(shareId: string, decision: "approved" | "declined") {
    await fetch(`/api/v1/measurements/share/${shareId}/respond`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    await load();
  }

  async function revoke(shareId: string) {
    await fetch(`/api/v1/measurements/share/${shareId}/revoke`, { method: "POST" });
    await load();
  }

  return (
    <main className="shell stack">
      <h1 className="title">Measurement shares</h1>
      {error ? <p role="alert">{error}</p> : null}
      {items.map(({ share, set, customerName }) => (
        <article key={share.id} className="card stack">
          <strong>{set.label}</strong>
          <p className="muted">
            {customerName} · {set.unit} · {share.status}
          </p>
          {share.status === "requested" && (
            <div className="chip-rail">
              <Button onClick={() => respond(share.id, "approved")}>Approve</Button>
              <Button variant="secondary" onClick={() => respond(share.id, "declined")}>
                Decline
              </Button>
            </div>
          )}
          {share.status === "approved" && (
            <Button variant="secondary" onClick={() => revoke(share.id)}>
              Revoke access
            </Button>
          )}
        </article>
      ))}
      {!items.length && !error && <p className="muted">No share requests yet.</p>}
    </main>
  );
}
