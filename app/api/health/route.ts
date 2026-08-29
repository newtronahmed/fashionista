import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { logger } from "@/lib/observability/logger";
import pkg from "@/package.json";

export const dynamic = "force-dynamic";

/** Lightweight liveness/readiness probe (DB connectivity + version). */
export async function GET() {
  let dbOk = true;
  let dbError: string | null = null;
  try {
    await db.execute(sql`select 1`);
  } catch (error) {
    dbOk = false;
    dbError = error instanceof Error ? error.message : "unknown";
    logger.error("health check failed", { db: dbError });
  }
  return Response.json(
    {
      status: dbOk ? "ok" : "degraded",
      version: pkg.version,
      db: dbOk ? "ok" : "error",
      time: new Date().toISOString(),
      ...(dbError ? { dbError } : {}),
    },
    { status: dbOk ? 200 : 503 },
  );
}
