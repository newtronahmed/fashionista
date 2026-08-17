import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import {
  deletePushSubscription,
  upsertPushSubscription,
} from "@/lib/notifications/service";
import { getVapidPublicKey } from "@/lib/notifications/web-push";

const schema = z.object({
  endpoint: z.string().url(),
  keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
});

/** Stores a browser push subscription; returns VAPID public key when available. */
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const parsed = schema.parse(await request.json());
    const subscription = await upsertPushSubscription(user.id, parsed.endpoint, parsed.keys);
    return jsonOk({ subscription, vapidPublicKey: getVapidPublicKey() }, 201);
  } catch (error) {
    return jsonError(error);
  }
}

/** Removes a browser push subscription. */
export async function DELETE(request: Request) {
  try {
    const user = await requireSession();
    const parsed = z.object({ endpoint: z.string().url() }).parse(await request.json());
    await deletePushSubscription(user.id, parsed.endpoint);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
