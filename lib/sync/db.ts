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

interface FashionistaDb extends DBSchema {
  syncQueue: {
    key: string;
    value: SyncQueueItem;
    indexes: { "by-status": string };
  };
}

let dbPromise: Promise<IDBPDatabase<FashionistaDb>> | null = null;

/** Opens the client IndexedDB used for the offline sync queue. */
export function getSyncDb() {
  if (!dbPromise) {
    dbPromise = openDB<FashionistaDb>("fashionista", 1, {
      upgrade(db) {
        const queue = db.createObjectStore("syncQueue", { keyPath: "id" });
        queue.createIndex("by-status", "status");
      },
    });
  }
  return dbPromise;
}
