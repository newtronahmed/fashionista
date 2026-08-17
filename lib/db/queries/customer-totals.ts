import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { orders } from "@/lib/db/schema/orders";
import { payments } from "@/lib/db/schema/payments";

/** Recomputes CRM financial totals from authoritative orders and payments. */
export async function getCustomerTotals(designerUserId: string, customerId: string) {
  const scope = and(
    eq(orders.designerUserId, designerUserId),
    eq(orders.customerId, customerId),
    isNull(orders.deletedAt),
  );
  const [[orderTotals], [paymentTotals]] = await Promise.all([
    db
      .select({
        totalOrders: sql<number>`count(*)::int`,
        totalPriceMinor: sql<number>`coalesce(sum(${orders.totalPriceMinor}), 0)::int`,
      })
      .from(orders)
      .where(scope),
    db
      .select({
        totalSpentMinor: sql<number>`coalesce(sum(${payments.amountMinor}), 0)::int`,
      })
      .from(payments)
      .innerJoin(orders, eq(orders.id, payments.orderId))
      .where(scope),
  ]);
  const totalSpentMinor = paymentTotals?.totalSpentMinor ?? 0;
  return {
    totalOrders: orderTotals?.totalOrders ?? 0,
    totalSpentMinor,
    balanceDueMinor: Math.max(
      (orderTotals?.totalPriceMinor ?? 0) - totalSpentMinor,
      0,
    ),
  };
}
