import Link from "next/link";
import { requireRole } from "@/lib/auth/guards";
import { getOrder } from "@/lib/db/queries/orders";
import { formatMoney } from "@/lib/domain/format-money";
import { FinancialSummary } from "@/components/orders/financial-summary";
import { OrderPhotos } from "@/components/orders/order-photos";
import { OverdueBadge } from "@/components/orders/overdue-badge";
import { PendingBadge } from "@/components/orders/pending-badge";
import { RecordPaymentForm } from "@/components/orders/record-payment-form";
import { ShareToSocialButton } from "@/components/orders/share-to-social-button";
import { StageTracker } from "@/components/orders/stage-tracker";
import { AppHeader } from "@/components/ui/app-header";
import { ListRow } from "@/components/ui/list-row";

export const dynamic = "force-dynamic";

/** Renders one complete order workflow with stages and finances inline. */
export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("designer");
  const order = await getOrder(user.id, (await params).id);
  return (
    <main className="shell stack">
      <AppHeader
        title={order.description}
        eyebrow={order.customerName}
        backHref="/orders"
        trailing={
          <span className="chip-rail">
            <PendingBadge orderId={order.id} />
            <OverdueBadge overdue={order.overdue} />
          </span>
        }
      />
      <StageTracker orderId={order.id} stage={order.stage} />
      <FinancialSummary {...order} />
      <RecordPaymentForm orderId={order.id} />
      <section className="stack">
        <h2 className="subtitle">Payment history</h2>
        {order.payments.length ? (
          order.payments.map((payment) => (
            <ListRow
              key={payment.id}
              href={`#payment-${payment.id}`}
              title={formatMoney(payment.amountMinor, order.currencyCode)}
              subtitle={payment.method.replace("_", " ")}
            />
          ))
        ) : (
          <p className="muted">No payments recorded.</p>
        )}
      </section>
      <OrderPhotos orderId={order.id} photos={order.photos} />
      <ShareToSocialButton orderId={order.id} stage={order.stage} />
      <p>
        <Link href={`/customers/${order.customerId}`} className="meta">
          View customer
        </Link>
      </p>
    </main>
  );
}
