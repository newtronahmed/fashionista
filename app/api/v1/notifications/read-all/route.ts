import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { markAllNotificationsRead } from "@/lib/notifications/service";

/** Marks every notification as read for the current user. */
export async function POST() {
  try {
    const user = await requireSession();
    await markAllNotificationsRead(user.id);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
