import { requireRole } from "@/lib/auth/guards";
import { jsonError, jsonOk } from "@/lib/api/json";
import { getReportSummary } from "@/lib/db/queries/payments";

/** Returns simple financial totals for the current designer. */
export async function GET() {
  try {
    const user = await requireRole("designer");
    return jsonOk(await getReportSummary(user.id));
  } catch (error) {
    return jsonError(error);
  }
}
