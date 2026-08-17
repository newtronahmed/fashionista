import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { checkAndEmitDueReminders } from "@/lib/notifications/reminders";

/** Runs an on-demand overdue reminder check for the designer. */
export async function POST() {
  try {
    const user = await requireRole("designer");
    const items = await checkAndEmitDueReminders(user.id);
    return jsonOk({ created: items.length });
  } catch (error) {
    return jsonError(error);
  }
}
