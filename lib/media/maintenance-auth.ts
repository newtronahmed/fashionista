import { ApiError } from "@/lib/api/errors";
import { getServerEnv } from "@/lib/db/env";

export type MaintenanceSecrets = {
  maintenanceToken?: string;
  cronSecret?: string;
};

/**
 * Authorizes media-GC and other maintenance routes.
 * Accepts `x-maintenance-token` or `Authorization: Bearer …` so both curl
 * and Vercel Cron (`CRON_SECRET`) work.
 */
export function authorizeMaintenanceRequest(
  request: Request,
  secrets: MaintenanceSecrets = {
    maintenanceToken: getServerEnv().MAINTENANCE_TOKEN,
    cronSecret: process.env.CRON_SECRET?.trim() || undefined,
  },
): void {
  const configured = [secrets.maintenanceToken, secrets.cronSecret].filter(
    (value): value is string => Boolean(value),
  );
  if (configured.length === 0) {
    throw new ApiError(
      503,
      "MAINTENANCE_DISABLED",
      "Set MAINTENANCE_TOKEN (or CRON_SECRET) to enable media garbage collection.",
    );
  }

  const headerToken = request.headers.get("x-maintenance-token")?.trim();
  const authorization = request.headers.get("authorization");
  const bearer =
    authorization && /^bearer\s+/i.test(authorization)
      ? authorization.replace(/^bearer\s+/i, "").trim()
      : undefined;
  const provided = headerToken || bearer;
  if (!provided || !configured.includes(provided)) {
    throw new ApiError(401, "UNAUTHORIZED", "Invalid maintenance token.");
  }
}
