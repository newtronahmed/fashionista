import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import {
  listNotifications,
  markAllNotificationsRead,
} from "@/lib/notifications/service";

/** Lists in-app notifications for the signed-in user. */
export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const cursor = new URL(request.url).searchParams.get("cursor") ?? undefined;
    return jsonOk(await listNotifications(user.id, cursor));
  } catch (error) {
    return jsonError(error);
  }
}

/** Marks all notifications read when body.action === read-all. */
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = z.object({ action: z.literal("read-all") }).parse(await request.json());
    if (body.action === "read-all") await markAllNotificationsRead(user.id);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
