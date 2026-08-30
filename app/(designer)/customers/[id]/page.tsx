import Link from "next/link";
import { DeleteCustomerDialog } from "@/components/customers/delete-customer-dialog";
import { FashionistaSocialPanel } from "@/components/customers/fashionista-social-panel";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/ui/app-header";
import { ListRow } from "@/components/ui/list-row";
import { StatCard } from "@/components/ui/stat-card";
import { requireRole } from "@/lib/auth/guards";
import { getCustomerTotals } from "@/lib/db/queries/customer-totals";
import { getCustomer } from "@/lib/db/queries/customers";
import { listOrders } from "@/lib/db/queries/orders";
import { buildWhatsAppLink } from "@/lib/contacts/whatsapp-link";
import { formatMoney } from "@/lib/domain/format-money";
import { formatPhone } from "@/lib/phone/e164";

export const dynamic = "force-dynamic";

/** Renders customer contact actions, totals, recent orders, and account discovery. */
export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("designer");
  const id = (await params).id;
  const [customer, totals, recentOrders] = await Promise.all([
    getCustomer(user.id, id),
    getCustomerTotals(user.id, id),
    listOrders(user.id, { customerId: id }),
  ]);
  return (
    <main className="shell stack">
      <AppHeader title={customer.fullName} eyebrow={formatPhone(customer.phoneE164)} backHref="/customers" />
      <div className="chip-rail">
        <Button asChild>
          <a href={`tel:${customer.phoneE164}`}>Call</a>
        </Button>
        <Button asChild variant="secondary">
          <a
            href={buildWhatsAppLink(
              customer.phoneE164,
              `Hi ${customer.fullName}, this is a message from Fashionista.`,
            )}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
        </Button>
        <Button asChild variant="secondary">
          <Link href={`/orders/new?customerId=${customer.id}`}>New order</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href={`/customers/${customer.id}/measurements`}>Measurements</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href={`/customers/${customer.id}/edit`}>Edit</Link>
        </Button>
      </div>
      <div className="stats-grid">
        <StatCard label="Total orders" value={String(totals.totalOrders)} />
        <StatCard label="Total spent" value={formatMoney(totals.totalSpentMinor)} />
        <StatCard
          label="Balance due"
          value={formatMoney(totals.balanceDueMinor)}
          tone={totals.balanceDueMinor > 0 ? "warning" : "default"}
        />
      </div>
      <section className="stack">
        <h2 className="subtitle">Recent orders</h2>
        {recentOrders.slice(0, 5).map((order) => (
          <ListRow
            key={order.id}
            href={`/orders/${order.id}`}
            title={order.description}
            subtitle={`Due ${order.dueDate}`}
          />
        ))}
        {!recentOrders.length ? <p className="muted">No orders yet.</p> : null}
      </section>
      <FashionistaSocialPanel
        customerId={customer.id}
        linkedUserId={customer.linkedUserId}
      />
      <DeleteCustomerDialog customerId={customer.id} />
    </main>
  );
}
