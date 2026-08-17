import "server-only";
import webpush from "web-push";
import { getServerEnv } from "@/lib/db/env";

type PushSubscriptionRow = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

type PushPayload = {
  title: string;
  body: string;
  data?: Record<string, unknown>;
};

let configured = false;

function ensureVapid() {
  if (configured) return true;
  const env = getServerEnv();
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return false;
  webpush.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);
  configured = true;
  return true;
}

/**
 * Sends a Web Push payload when VAPID keys are configured.
 * Without keys, logs a mock success so local/dev remains usable.
 */
export async function sendWebPush(subscription: PushSubscriptionRow, payload: PushPayload) {
  if (!ensureVapid()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[web-push:mock]", payload.title);
    }
    return { mocked: true as const };
  }
  try {
    await webpush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: subscription.keys,
      },
      JSON.stringify(payload),
    );
    return { mocked: false as const };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[web-push:failed]", error instanceof Error ? error.message : "unknown");
    }
    return { mocked: false as const, failed: true as const };
  }
}

/** Returns the public VAPID key for browser subscribe flows, if configured. */
export function getVapidPublicKey() {
  return getServerEnv().VAPID_PUBLIC_KEY ?? null;
}
