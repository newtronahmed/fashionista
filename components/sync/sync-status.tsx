"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { flushSyncQueue, registerFlushOnReconnect } from "@/lib/sync/flush";
import { countPendingMutations } from "@/lib/sync/queue";

/** Shows pending offline mutation count and a manual flush control. */
export function SyncStatus() {
  const [pending, setPending] = useState(0);
  const [message, setMessage] = useState("");

  async function refresh() {
    setPending(await countPendingMutations());
  }

  useEffect(() => {
    void refresh();
    return registerFlushOnReconnect();
  }, []);

  async function flush() {
    try {
      const result = await flushSyncQueue();
      setMessage(`Synced ${result.flushed} change(s).`);
      await refresh();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Sync failed.");
    }
  }

  return (
    <section className="card stack">
      <div className="app-header">
        <h2 className="subtitle">Offline sync</h2>
        {pending > 0 ? (
          <Badge tone="pending">{pending} pending</Badge>
        ) : (
          <Badge tone="synced">Synced</Badge>
        )}
      </div>
      <p className="muted">
        Offline mode can view recent customers/orders and queue stage, note, and payment
        updates. Measurement share approvals and contact imports require an online
        connection.
      </p>
      <Button variant="secondary" onClick={flush} disabled={!pending}>
        Sync now
      </Button>
      {message ? <p className="muted">{message}</p> : null}
    </section>
  );
}
