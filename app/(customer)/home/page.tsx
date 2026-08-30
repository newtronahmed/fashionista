import Link from "next/link";
import { redirect } from "next/navigation";
import { CustomerGlance } from "@/components/home/customer-glance";
import { DesignerGlance } from "@/components/home/designer-glance";
import { ListRow } from "@/components/ui/list-row";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/ui/app-header";
import { requireSession } from "@/lib/auth/guards";
import { listCustomers } from "@/lib/db/queries/customers";
import { listCustomerShareInbox } from "@/lib/db/queries/measurements";
import { listOrders } from "@/lib/db/queries/orders";
import { getReportSummary } from "@/lib/db/queries/payments";
import { getSettings } from "@/lib/db/queries/settings";
import { formatPhone } from "@/lib/phone/e164";
import { countUnreadNotifications } from "@/lib/notifications/service";

export const dynamic = "force-dynamic";

/**
 * Shared /home by role. Designers see glance stats and recent customers.
 * Customers see measurement requests and alerts.
 */
export default async function HomePage() {
  const user = await requireSession();
  if (user.role === "designer") {
    const [settings, recentCustomers, overdueOrders, summary] = await Promise.all([
      getSettings(user.id),
      listCustomers(user.id, "", "", { limit: 5 }),
      listOrders(user.id, { view: "overdue", limit: 50 }),
      getReportSummary(user.id),
    ]);
    const greeting =
      settings.account?.businessName || settings.account?.displayName || "Fashionista";
    return (
      <main className="shell stack">
        <AppHeader
          eyebrow="Good to have you back"
          title={greeting}
          trailing={
            recentCustomers.length > 0 ? (
              <Button asChild>
                <Link href="/customers/new">Add</Link>
              </Button>
            ) : undefined
          }
        />
        <DesignerGlance
          overdueCount={overdueOrders.length}
          outstandingMinor={summary.outstandingBalanceMinor}
          currencyCode={summary.currencyCode}
        />
        {recentCustomers.length === 0 ? (
          <EmptyState
            title="Add your first customer"
            description="Start with one customer, then create orders and track production stages."
            actionHref="/customers/new"
            actionLabel="Add customer"
          />
        ) : (
          <section className="stack">
            <div className="app-header">
              <h2 className="subtitle">Recent customers</h2>
              <Link href="/customers" className="meta">
                View all
              </Link>
            </div>
            <div className="stack">
              {recentCustomers.map((customer) => (
                <ListRow
                  key={customer.id}
                  href={`/customers/${customer.id}`}
                  title={customer.fullName}
                  subtitle={formatPhone(customer.phoneE164)}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    );
  }
  if (user.role !== "customer") redirect("/sign-in");
  const [inbox, unread] = await Promise.all([
    listCustomerShareInbox(user.id),
    countUnreadNotifications(user.id),
  ]);
  const pendingShares = inbox.filter((item) => item.share.status === "requested").length;
  return (
    <main className="shell stack">
      <AppHeader title="Your Fashionista" />
      <CustomerGlance pendingShareCount={pendingShares} unreadNotifications={unread} />
      <EmptyState
        title="Stay close to your designers"
        description="Review measurement share requests, follow designers, and keep an eye on notifications."
        actionHref="/measurements"
        actionLabel="Open measurements"
      />
    </main>
  );
}
