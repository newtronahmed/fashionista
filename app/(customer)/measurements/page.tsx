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

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/measurements/inbox")
      .then((response) => {
        if (!response.ok) throw new Error("INBOX_LOAD_FAILED");
        return response.json() as Promise<{ items: InboxItem[] }>;
      })
      .then((data) => {
        if (!cancelled) setItems(data.items);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load share requests.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function respond(shareId: string, decision: "approved" | "declined") {
    await fetch(`/api/v1/measurements/share/${shareId}/respond`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    await reload();
  }

  async function revoke(shareId: string) {
    await fetch(`/api/v1/measurements/share/${shareId}/revoke`, { method: "POST" });
    await reload();
  }

  /** Refreshes the inbox after a mutation (event-handler context). */
  async function reload() {
    const response = await fetch("/api/v1/measurements/inbox");
    if (!response.ok) {
      setError("Could not load share requests.");
      return;
    }
    const data = (await response.json()) as { items: InboxItem[] };
    setItems(data.items);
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
