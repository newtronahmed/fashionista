import "server-only";
import { and, eq, gte, inArray, isNull, lt, ne } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { orders } from "@/lib/db/schema/orders";
import { notifications } from "@/lib/db/schema/notifications";
import { createNotification } from "@/lib/notifications/service";
import { startOfDay } from "@/lib/domain/reminder-window";

/**
 * On-demand overdue reminder checker for one designer.
 * Safe to call from settings or a lightweight cron route; emits at most one
 * reminder per order per local day.
 */
export async function checkAndEmitDueReminders(designerUserId: string) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const overdue = await db
    .select({ id: orders.id, description: orders.description, dueDate: orders.dueDate })
    .from(orders)
    .where(
      and(
        eq(orders.designerUserId, designerUserId),
        isNull(orders.deletedAt),
        lt(orders.dueDate, today),
        ne(orders.stage, "delivered"),
      ),
    )
    .limit(25);

  if (!overdue.length) return [];

  const alreadyReminded = await db
    .select({ entityId: notifications.entityId, createdAt: notifications.createdAt })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, designerUserId),
        eq(notifications.category, "reminder"),
        eq(notifications.entityType, "order"),
        inArray(notifications.entityId, overdue.map((order) => order.id)),
        gte(notifications.createdAt, startOfDay(now)),
      ),
    );

  const remindedOrderIds = new Set(
    alreadyReminded.map((row) => row.entityId ?? ""),
  );

  const results = [];
  for (const order of overdue) {
    if (remindedOrderIds.has(order.id)) continue;
    results.push(
      await createNotification({
        userId: designerUserId,
        category: "reminder",
        title: "Due reminder",
        body: `${order.description} is overdue (due ${order.dueDate}).`,
        entityType: "order",
        entityId: order.id,
      }),
    );
  }
  return results;
}
