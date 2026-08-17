import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import { orders, orderStageEvents } from "@/lib/db/schema/orders";
import { nextStage } from "./stages";

/** Advances exactly one stage under a row lock and safely replays duplicate keys. */
export async function advanceStage(
  designerUserId: string,
  orderId: string,
  idempotencyKey: string,
  clientQueuedAt?: Date,
) {
  return db.transaction(async (tx) => {
    const existing = await tx.query.orderStageEvents.findFirst({
      where: and(
        eq(orderStageEvents.orderId, orderId),
        eq(orderStageEvents.idempotencyKey, idempotencyKey),
      ),
    });
    if (existing) {
      return {
        orderId,
        fromStage: existing.fromStage,
        toStage: existing.toStage,
        replayed: true,
      };
    }

    const [order] = await tx
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.designerUserId, designerUserId),
          isNull(orders.deletedAt),
        ),
      )
      .for("update")
      .limit(1);
    if (!order) throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
    const toStage = nextStage(order.stage);
    if (!toStage) {
      throw new ApiError(409, "ORDER_DELIVERED", "This order is already delivered.");
    }

    await tx
      .update(orders)
      .set({ stage: toStage, updatedAt: new Date() })
      .where(eq(orders.id, orderId));
    await tx.insert(orderStageEvents).values({
      orderId,
      fromStage: order.stage,
      toStage,
      idempotencyKey,
      clientQueuedAt,
    });
    return { orderId, fromStage: order.stage, toStage, replayed: false };
  });
}
