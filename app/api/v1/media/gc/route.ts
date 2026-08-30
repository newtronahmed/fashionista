import { jsonError, jsonOk } from "@/lib/api/json";
import { authorizeMaintenanceRequest } from "@/lib/media/maintenance-auth";
import { collectOrphanAssets, deleteOrphanAssets } from "@/lib/media/gc";

/**
 * Runs orphan media garbage collection.
 * Vercel Cron issues GET with `Authorization: Bearer $CRON_SECRET`.
 */
async function runGarbageCollection(request: Request) {
  try {
    authorizeMaintenanceRequest(request);
    const assets = await collectOrphanAssets();
    const deleted = await deleteOrphanAssets(assets);
    return jsonOk({ deleted, scanned: assets.length });
  } catch (error) {
    return jsonError(error);
  }
}

/** Vercel Cron entry point (daily). */
export async function GET(request: Request) {
  return runGarbageCollection(request);
}

/** Manual / curl entry point (`x-maintenance-token`). */
export async function POST(request: Request) {
  return runGarbageCollection(request);
}
