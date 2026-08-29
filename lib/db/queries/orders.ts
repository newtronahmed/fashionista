import "server-only";
import { and, desc, eq, ilike, inArray, isNull, or } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import { customers } from "@/lib/db/schema/crm";
import { mediaAssets } from "@/lib/db/schema/media";
import { orders, orderStageEvents } from "@/lib/db/schema/orders";
import { payments } from "@/lib/db/schema/payments";
import { calculateFinancials } from "@/lib/domain/money";
import { isOverdue, type OrderStage } from "@/lib/domain/stages";
import { withReadUrls } from "@/lib/media/signed-url";

export type OrderInput = {
  customerId: string;
  description: string;
  dueDate: string;
  totalPriceMinor: number;
  estimatedCostsMinor?: number;
  notes?: string | null;
  currencyCode?: string;
  photoAssetIds?: string[];
};

async function paymentAmounts(orderIds: string[]) {
  if (!orderIds.length) return new Map<string, number[]>();
  const rows = await db
    .select({ orderId: payments.orderId, amountMinor: payments.amountMinor })
    .from(payments)
    .where(inArray(payments.orderId, orderIds));
  return rows.reduce((map, row) => {
    map.set(row.orderId, [...(map.get(row.orderId) ?? []), row.amountMinor]);
    return map;
  }, new Map<string, number[]>());
}

/** Lists scoped orders with customer names, overdue state, and live financials. */
export async function listOrders(
  designerUserId: string,
  filters: {
    view?: "active" | "completed" | "overdue";
    customerId?: string;
    query?: string;
    limit?: number;
    offset?: number;
    all?: boolean;
  } = {},
) {
  const limit = filters.limit ?? 50;
  const offset = filters.offset ?? 0;
  const rows = db
    .select({ order: orders, customerName: customers.fullName })
    .from(orders)
    // LEFT JOIN keeps historical orders visible after their customer is soft-deleted.
    .leftJoin(customers, eq(customers.id, orders.customerId))
    .where(
      and(
        eq(orders.designerUserId, designerUserId),
        isNull(orders.deletedAt),
        filters.customerId ? eq(orders.customerId, filters.customerId) : undefined,
        filters.query
          ? or(
              ilike(orders.description, `%${filters.query}%`),
              ilike(customers.fullName, `%${filters.query}%`),
            )
          : undefined,
      ),
    )
    .orderBy(desc(orders.updatedAt));
  // Exports want every matching row; list views paginate.
  const paged = filters.all ? rows : rows.limit(limit).offset(offset);
  const resolved = await paged;
  const amounts = await paymentAmounts(resolved.map(({ order }) => order.id));
  return resolved
    .map(({ order, customerName }) => ({
      ...order,
      customerName: customerName ?? "Former customer",
      overdue: isOverdue(order.dueDate, order.stage),
      ...calculateFinancials(
        order.totalPriceMinor,
        order.estimatedCostsMinor,
        amounts.get(order.id) ?? [],
      ),
    }))
    .filter((order) => {
      if (filters.view === "overdue") return order.overdue;
      if (filters.view === "completed")
        return order.stage === "completed" || order.stage === "delivered";
      if (filters.view === "active")
        return order.stage !== "completed" && order.stage !== "delivered";
      return true;
    });
}

/** Returns one scoped order with events, payments, and calculated financials. */
export async function getOrder(designerUserId: string, id: string) {
  const row = await db
    .select({ order: orders, customerName: customers.fullName })
    .from(orders)
    // LEFT JOIN keeps the detail page reachable after the customer is soft-deleted.
    .leftJoin(customers, eq(customers.id, orders.customerId))
    .where(
      and(
        eq(orders.id, id),
        eq(orders.designerUserId, designerUserId),
        isNull(orders.deletedAt),
      ),
    )
    .limit(1);
  if (!row[0]) throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
  const [events, paymentRows, photoRows] = await Promise.all([
    db
      .select()
      .from(orderStageEvents)
      .where(eq(orderStageEvents.orderId, id))
      .orderBy(orderStageEvents.createdAt),
    db.select().from(payments).where(eq(payments.orderId, id)).orderBy(desc(payments.paidAt)),
    db
      .select()
      .from(mediaAssets)
      .where(and(eq(mediaAssets.orderId, id), eq(mediaAssets.purpose, "order"))),
  ]);
  const photos = await withReadUrls(photoRows);
  const { order, customerName } = row[0];
  return {
    ...order,
    customerName: customerName ?? "Former customer",
    overdue: isOverdue(order.dueDate, order.stage),
    events,
    payments: paymentRows,
    photos,
    ...calculateFinancials(
      order.totalPriceMinor,
      order.estimatedCostsMinor,
      paymentRows.map((payment) => payment.amountMinor),
    ),
  };
}

/** Creates an order only when the linked customer belongs to the designer. */
export async function createOrder(designerUserId: string, input: OrderInput) {
  const customer = await db.query.customers.findFirst({
    where: and(
      eq(customers.id, input.customerId),
      eq(customers.designerUserId, designerUserId),
      isNull(customers.deletedAt),
    ),
  });
  if (!customer) throw new ApiError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
  const { photoAssetIds = [], ...orderInput } = input;
  const [created] = await db
    .insert(orders)
    .values({
      designerUserId,
      ...orderInput,
      estimatedCostsMinor: orderInput.estimatedCostsMinor ?? 0,
    })
    .returning();
  if (photoAssetIds.length) {
    await attachOrderPhotos(designerUserId, created.id, photoAssetIds);
  }
  return created;
}

/** Links previously uploaded media assets to an order owned by the designer. */
export async function attachOrderPhotos(
  designerUserId: string,
  orderId: string,
  photoAssetIds: string[],
) {
  if (!photoAssetIds.length) return [];
  await db
    .update(mediaAssets)
    .set({ orderId, purpose: "order" })
    .where(
      and(
        eq(mediaAssets.ownerUserId, designerUserId),
        inArray(mediaAssets.id, photoAssetIds),
      ),
    );
  return db
    .select()
    .from(mediaAssets)
    .where(and(eq(mediaAssets.orderId, orderId), eq(mediaAssets.purpose, "order")));
}

/** Updates editable order fields without permitting stage jumps. */
export async function updateOrder(
  designerUserId: string,
  id: string,
  input: Partial<Omit<OrderInput, "customerId">> & { photoAssetIds?: string[] },
) {
  const { photoAssetIds, ...fields } = input;
  const [updated] = await db
    .update(orders)
    .set({ ...fields, updatedAt: new Date() })
    .where(
      and(
        eq(orders.id, id),
        eq(orders.designerUserId, designerUserId),
        isNull(orders.deletedAt),
      ),
    )
    .returning();
  if (!updated) throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
  if (photoAssetIds?.length) {
    await attachOrderPhotos(designerUserId, id, photoAssetIds);
  }
  return updated;
}

/** Soft-deletes one scoped order. */
export async function deleteOrder(designerUserId: string, id: string) {
  const [deleted] = await db
    .update(orders)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(orders.id, id),
        eq(orders.designerUserId, designerUserId),
        isNull(orders.deletedAt),
      ),
    )
    .returning({ id: orders.id });
  if (!deleted) throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
}

export type AdvanceResult = {
  orderId: string;
  fromStage: OrderStage;
  toStage: OrderStage;
};
