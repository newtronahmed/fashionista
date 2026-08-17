import "server-only";
import { and, eq, isNull, lt, ne } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { orders } from "@/lib/db/schema/orders";
import { createNotification } from "@/lib/notifications/service";

/**
 * On-demand overdue reminder checker for one designer.
 * Safe to call from settings or a lightweight cron route.
 */
export async function checkAndEmitDueReminders(designerUserId: string) {
  const today = new Date().toISOString().slice(0, 10);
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

  const results = [];
  for (const order of overdue) {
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
