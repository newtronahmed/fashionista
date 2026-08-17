"use client";

import { getSyncDb, type SyncMutationType, type SyncQueueItem } from "./db";

/** Enqueues an offline-tolerant mutation for later flush. */
export async function enqueueMutation(input: {
  type: SyncMutationType;
  idempotencyKey: string;
  payload: Record<string, unknown>;
  id?: string;
}): Promise<SyncQueueItem> {
  const db = await getSyncDb();
  const item: SyncQueueItem = {
    id: input.id ?? crypto.randomUUID(),
    type: input.type,
    idempotencyKey: input.idempotencyKey,
    payload: input.payload,
    status: "pending",
    lastError: null,
    createdAt: Date.now(),
  };
  await db.put("syncQueue", item);
  return item;
}

/** Lists pending sync queue items oldest-first. */
export async function listPendingMutations() {
  const db = await getSyncDb();
  const items = await db.getAllFromIndex("syncQueue", "by-status", "pending");
  return items.sort((a, b) => a.createdAt - b.createdAt);
}

/** Counts pending mutations for badge UI. */
export async function countPendingMutations() {
  return (await listPendingMutations()).length;
}

/** Updates queue item status after a flush attempt. */
export async function markMutationResult(
  id: string,
  status: "synced" | "failed",
  lastError?: string | null,
) {
  const db = await getSyncDb();
  const existing = await db.get("syncQueue", id);
  if (!existing) return;
  await db.put("syncQueue", { ...existing, status, lastError: lastError ?? null });
}
