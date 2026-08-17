import "server-only";
import { and, desc, eq, inArray, isNull, lt, ne, sql } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import {
  notificationPreferences,
  notifications,
  pushSubscriptions,
} from "@/lib/db/schema/notifications";
import { orders } from "@/lib/db/schema/orders";
import { sendWebPush } from "@/lib/notifications/web-push";

export type NotificationCategory =
  | "order_stage"
  | "measurement"
  | "payment"
  | "social"
  | "reminder";

export type CreateNotificationInput = {
  userId: string;
  category: NotificationCategory;
  title: string;
  body: string;
  entityType?: string;
  entityId?: string;
};

const preferenceKey: Record<NotificationCategory, keyof typeof preferenceDefaults> = {
  order_stage: "orderStagePush",
  measurement: "measurementPush",
  payment: "paymentPush",
  social: "socialPush",
  reminder: "reminderPush",
};

const preferenceDefaults = {
  orderStagePush: true,
  measurementPush: true,
  paymentPush: true,
  socialPush: true,
  reminderPush: true,
};

/** Creates an in-app notification and optionally fan-outs Web Push. */
export async function createNotification(input: CreateNotificationInput) {
  const [item] = await db
    .insert(notifications)
    .values({
      userId: input.userId,
      category: input.category,
      title: input.title,
      body: input.body,
      entityType: input.entityType,
      entityId: input.entityId,
    })
    .returning();

  const preferences =
    (await db.query.notificationPreferences.findFirst({
      where: eq(notificationPreferences.userId, input.userId),
    })) ?? preferenceDefaults;

  if (preferences[preferenceKey[input.category]]) {
    const subscriptions = await db
      .select()
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.userId, input.userId));
    await Promise.all(
      subscriptions.map(async (subscription) => {
        await sendWebPush(subscription, {
          title: input.title,
          body: input.body,
          data: { entityType: input.entityType, entityId: input.entityId },
        });
      }),
    );
  }

  return item;
}

/** Lists notifications newest-first with optional cursor pagination. */
export async function listNotifications(userId: string, cursor?: string, limit = 30) {
  const rows = await db
    .select()
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        cursor ? lt(notifications.createdAt, new Date(cursor)) : undefined,
      ),
    )
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
  return {
    items: rows,
    nextCursor: rows.length ? rows[rows.length - 1]?.createdAt.toISOString() : null,
  };
}

/** Marks one notification as read for the owner. */
export async function markNotificationRead(userId: string, id: string) {
  const [updated] = await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
    .returning();
  if (!updated) throw new ApiError(404, "NOTIFICATION_NOT_FOUND", "Notification not found.");
  return updated;
}

/** Marks all unread notifications as read. */
export async function markAllNotificationsRead(userId: string) {
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
}

/** Stores or refreshes a browser push subscription. */
export async function upsertPushSubscription(
  userId: string,
  endpoint: string,
  keys: { p256dh: string; auth: string },
) {
  const existing = await db.query.pushSubscriptions.findFirst({
    where: eq(pushSubscriptions.endpoint, endpoint),
  });
  if (existing) {
    const [updated] = await db
      .update(pushSubscriptions)
      .set({ userId, keys })
      .where(eq(pushSubscriptions.id, existing.id))
      .returning();
    return updated;
  }
  const [created] = await db
    .insert(pushSubscriptions)
    .values({ userId, endpoint, keys })
    .returning();
  return created;
}

/** Removes a push subscription by endpoint. */
export async function deletePushSubscription(userId: string, endpoint: string) {
  await db
    .delete(pushSubscriptions)
    .where(
      and(eq(pushSubscriptions.userId, userId), eq(pushSubscriptions.endpoint, endpoint)),
    );
}

/** Counts unread notifications for badge UIs. */
export async function countUnreadNotifications(userId: string) {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
  return row?.count ?? 0;
}

/** Finds overdue active orders and emits reminder notifications once per day window. */
export async function emitOverdueReminders(designerUserId: string) {
  const today = new Date().toISOString().slice(0, 10);
  const overdueOrders = await db
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.designerUserId, designerUserId),
        isNull(orders.deletedAt),
        lt(orders.dueDate, today),
        ne(orders.stage, "delivered"),
      ),
    )
    .limit(50);

  const created = [];
  for (const order of overdueOrders) {
    created.push(
      await createNotification({
        userId: designerUserId,
        category: "reminder",
        title: "Order overdue",
        body: `${order.description} was due ${order.dueDate}.`,
        entityType: "order",
        entityId: order.id,
      }),
    );
  }
  return created;
}

/** Convenience helper used by emitters for batch fan-out. */
export async function createNotifications(inputs: CreateNotificationInput[]) {
  return Promise.all(inputs.map((input) => createNotification(input)));
}
