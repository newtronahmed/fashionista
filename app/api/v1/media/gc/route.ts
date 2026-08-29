import { ApiError } from "@/lib/api/errors";
import { jsonError, jsonOk } from "@/lib/api/json";
import { getServerEnv } from "@/lib/db/env";
import { collectOrphanAssets, deleteOrphanAssets } from "@/lib/media/gc";

/**
 * Maintenance endpoint that garbage-collects orphaned media assets
 * (uploaded but never attached, older than the grace window). Guarded by a
 * server-side MAINTENANCE_TOKEN so it is safe to call from a cron job.
 */
export async function POST(request: Request) {
  try {
    const env = getServerEnv();
    if (!env.MAINTENANCE_TOKEN) {
      throw new ApiError(
        503,
        "MAINTENANCE_DISABLED",
        "Set MAINTENANCE_TOKEN to enable media garbage collection.",
      );
    }
    const token = request.headers.get("x-maintenance-token");
    if (!token || token !== env.MAINTENANCE_TOKEN) {
      throw new ApiError(401, "UNAUTHORIZED", "Invalid maintenance token.");
    }
    const assets = await collectOrphanAssets();
    const deleted = await deleteOrphanAssets(assets);
    return jsonOk({ deleted, scanned: assets.length });
  } catch (error) {
    return jsonError(error);
  }
}
