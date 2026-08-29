"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { flushSyncQueue, registerFlushOnReconnect } from "@/lib/sync/flush";
import { countPendingMutations } from "@/lib/sync/queue";

/**
 * Module-level pending-count store. The IndexedDB queue is an external system,
 * so we expose it through useSyncExternalStore instead of calling setState
 * inside effects (which also fixes the stale badge after background flushes).
 */
let pendingCount = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitPendingChange() {
  listeners.forEach((listener) => listener());
}

async function refreshPendingCount() {
  const next = await countPendingMutations();
  if (next !== pendingCount) {
    pendingCount = next;
    emitPendingChange();
  }
}

function getPendingSnapshot() {
  return pendingCount;
}

/** Shows pending offline mutation count and a manual flush control. */
export function SyncStatus() {
  const pending = useSyncExternalStore(subscribe, getPendingSnapshot);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void refreshPendingCount();
    return registerFlushOnReconnect();
  }, []);

  async function flush() {
    try {
      const result = await flushSyncQueue();
      setMessage(`Synced ${result.flushed} change(s).`);
      await refreshPendingCount();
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
