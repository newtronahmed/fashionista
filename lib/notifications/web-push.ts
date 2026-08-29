import "server-only";
import webpush, { WebPushError } from "web-push";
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

export type SendWebPushResult =
  | { mocked: true }
  | { mocked: false; failed: boolean; gone: boolean };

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
 * Returns `gone` when the push service reports the subscription is dead
 * (404/410), so callers can prune it.
 */
export async function sendWebPush(
  subscription: PushSubscriptionRow,
  payload: PushPayload,
): Promise<SendWebPushResult> {
  if (!ensureVapid()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[web-push:mock]", payload.title);
    }
    return { mocked: true };
  }
  try {
    await webpush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: subscription.keys,
      },
      JSON.stringify(payload),
    );
    return { mocked: false, failed: false, gone: false };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[web-push:failed]", error instanceof Error ? error.message : "unknown");
    }
    const gone =
      error instanceof WebPushError &&
      (error.statusCode === 404 || error.statusCode === 410);
    return { mocked: false, failed: true, gone };
  }
}

/** Returns the public VAPID key for browser subscribe flows, if configured. */
export function getVapidPublicKey() {
  return getServerEnv().VAPID_PUBLIC_KEY ?? null;
}
