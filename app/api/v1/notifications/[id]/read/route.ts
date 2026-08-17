import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { markNotificationRead } from "@/lib/notifications/service";

type RouteContext = { params: Promise<{ id: string }> };

/** Marks one notification as read. */
export async function POST(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    const item = await markNotificationRead(user.id, (await params).id);
    return jsonOk({ item });
  } catch (error) {
    return jsonError(error);
  }
}
