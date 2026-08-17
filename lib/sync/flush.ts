"use client";

import { listPendingMutations, markMutationResult } from "./queue";

/** Flushes the IndexedDB sync queue against POST /api/v1/sync/mutations. */
export async function flushSyncQueue() {
  const pending = await listPendingMutations();
  if (!pending.length) return { flushed: 0, results: [] as Array<{ id: string; status: string }> };
  const response = await fetch("/api/v1/sync/mutations", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      mutations: pending.map((item) => ({
        id: item.id,
        type: item.type,
        idempotencyKey: item.idempotencyKey,
        payload: item.payload,
      })),
    }),
  });
  const data = (await response.json()) as {
    results?: Array<{ id: string; status: "synced" | "failed"; error?: string | null }>;
    error?: { message: string };
  };
  if (!response.ok || !data.results) {
    throw new Error(data.error?.message ?? "Could not sync offline changes.");
  }
  for (const result of data.results) {
    await markMutationResult(result.id, result.status, result.error ?? null);
  }
  return { flushed: data.results.length, results: data.results };
}

/** Registers reconnect/focus listeners that flush the queue when online. */
export function registerFlushOnReconnect() {
  if (typeof window === "undefined") return () => undefined;
  const run = () => {
    if (navigator.onLine) void flushSyncQueue().catch(() => undefined);
  };
  window.addEventListener("online", run);
  window.addEventListener("focus", run);
  run();
  return () => {
    window.removeEventListener("online", run);
    window.removeEventListener("focus", run);
  };
}
