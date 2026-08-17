import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import { orders } from "@/lib/db/schema/orders";
import { payments } from "@/lib/db/schema/payments";
import { calculateFinancials } from "@/lib/domain/money";

export type PaymentInput = {
  amountMinor: number;
  method: "cash" | "mobile_money" | "other";
  paidAt: Date;
  notes?: string | null;
};

/** Lists payment history only when the order is owned by the designer. */
export async function listPayments(designerUserId: string, orderId: string) {
  const order = await db.query.orders.findFirst({
    where: and(
      eq(orders.id, orderId),
      eq(orders.designerUserId, designerUserId),
      isNull(orders.deletedAt),
    ),
  });
  if (!order) throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
  return db.query.payments.findMany({
    where: eq(payments.orderId, orderId),
    orderBy: (table, { desc }) => desc(table.paidAt),
  });
}

/** Records an idempotent positive payment and returns refreshed financials. */
export async function createPayment(
  designerUserId: string,
  orderId: string,
  idempotencyKey: string,
  input: PaymentInput,
) {
  return db.transaction(async (tx) => {
    const order = await tx.query.orders.findFirst({
      where: and(
        eq(orders.id, orderId),
        eq(orders.designerUserId, designerUserId),
        isNull(orders.deletedAt),
      ),
    });
    if (!order) throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
    const existing = await tx.query.payments.findFirst({
      where: and(
        eq(payments.designerUserId, designerUserId),
        eq(payments.idempotencyKey, idempotencyKey),
      ),
    });
    if (existing && existing.orderId !== orderId) {
      throw new ApiError(409, "IDEMPOTENCY_CONFLICT", "That request key was reused.");
    }
    const payment =
      existing ??
      (
        await tx
          .insert(payments)
          .values({ designerUserId, orderId, idempotencyKey, ...input })
          .returning()
      )[0];
    const allPayments = await tx.query.payments.findMany({
      where: eq(payments.orderId, orderId),
    });
    return {
      payment,
      financials: calculateFinancials(
        order.totalPriceMinor,
        order.estimatedCostsMinor,
        allPayments.map((row) => row.amountMinor),
      ),
      replayed: Boolean(existing),
    };
  });
}

/** Computes simple revenue and outstanding totals for one designer. */
export async function getReportSummary(designerUserId: string) {
  const [orderTotals] = await db
    .select({ totalPriceMinor: sql<number>`coalesce(sum(${orders.totalPriceMinor}), 0)::int` })
    .from(orders)
    .where(and(eq(orders.designerUserId, designerUserId), isNull(orders.deletedAt)));
  const [paymentTotals] = await db
    .select({ totalRevenueMinor: sql<number>`coalesce(sum(${payments.amountMinor}), 0)::int` })
    .from(payments)
    .where(eq(payments.designerUserId, designerUserId));
  const totalRevenueMinor = paymentTotals?.totalRevenueMinor ?? 0;
  return {
    totalRevenueMinor,
    outstandingBalanceMinor: Math.max(
      (orderTotals?.totalPriceMinor ?? 0) - totalRevenueMinor,
      0,
    ),
    currencyCode: "GHS",
  };
}
