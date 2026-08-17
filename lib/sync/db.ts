"use client";

import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export type SyncMutationType = "stage_advance" | "note_update" | "payment_create";

export type SyncQueueItem = {
  id: string;
  type: SyncMutationType;
  idempotencyKey: string;
  payload: Record<string, unknown>;
  status: "pending" | "synced" | "failed";
  lastError?: string | null;
  createdAt: number;
};

interface StitchDeskDb extends DBSchema {
  syncQueue: {
    key: string;
    value: SyncQueueItem;
    indexes: { "by-status": string };
  };
  entityCache: {
    key: string;
    value: { key: string; data: unknown; updatedAt: number };
  };
}

let dbPromise: Promise<IDBPDatabase<StitchDeskDb>> | null = null;

/** Opens the client IndexedDB used for offline cache and sync queue. */
export function getSyncDb() {
  if (!dbPromise) {
    dbPromise = openDB<StitchDeskDb>("stitchdesk", 1, {
      upgrade(db) {
        const queue = db.createObjectStore("syncQueue", { keyPath: "id" });
        queue.createIndex("by-status", "status");
        db.createObjectStore("entityCache", { keyPath: "key" });
      },
    });
  }
  return dbPromise;
}

/** Caches a recently fetched entity for offline reads. */
export async function cacheEntity(key: string, data: unknown) {
  const db = await getSyncDb();
  await db.put("entityCache", { key, data, updatedAt: Date.now() });
}

/** Reads a cached entity when the network is unavailable. */
export async function readCachedEntity<T>(key: string): Promise<T | null> {
  const db = await getSyncDb();
  const row = await db.get("entityCache", key);
  return (row?.data as T | undefined) ?? null;
}
