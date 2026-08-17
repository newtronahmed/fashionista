import Link from "next/link";
import { requireRole } from "@/lib/auth/guards";
import { listOrders } from "@/lib/db/queries/orders";
import { formatMoney } from "@/lib/domain/format-money";
import { STAGE_LABELS } from "@/lib/domain/stages";
import { OverdueBadge } from "@/components/orders/overdue-badge";
import { PendingBadge } from "@/components/orders/pending-badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { AppHeader } from "@/components/ui/app-header";
import { ListRow } from "@/components/ui/list-row";
import { SearchField } from "@/components/ui/search-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ListPagination } from "@/components/ui/list-pagination";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 50;

/** Renders active, completed, and overdue designer order views. */
export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    view?: "active" | "completed" | "overdue";
    query?: string;
    page?: string;
  }>;
}) {
  const user = await requireRole("designer");
  const filters = await searchParams;
  const view = filters.view ?? "active";
  const page = Math.max(1, Number(filters.page ?? "1") || 1);
  const items = await listOrders(user.id, {
    ...filters,
    view,
    limit: PAGE_SIZE + 1,
    offset: (page - 1) * PAGE_SIZE,
  });
  const hasMore = items.length > PAGE_SIZE;
  const pageItems = items.slice(0, PAGE_SIZE);
  return (
    <main className="shell stack list-split">
      <AppHeader
        title="Orders"
        trailing={
          <Button asChild>
            <Link href="/orders/new">New</Link>
          </Button>
        }
      />
      <SegmentedControl
        value={view}
        options={[
          { value: "active", label: "Active", href: "/orders?view=active" },
          { value: "completed", label: "Completed", href: "/orders?view=completed" },
          { value: "overdue", label: "Overdue", href: "/orders?view=overdue" },
        ]}
      />
      <form className="sticky-search">
        <SearchField
          id="order-search"
          label="Search orders"
          defaultValue={filters.query}
          placeholder="Customer or style"
        />
      </form>
      {pageItems.length ? (
        <>
          <div className="stack">
            {pageItems.map((order) => (
              <ListRow
                key={order.id}
                href={`/orders/${order.id}`}
                title={order.customerName}
                subtitle={`${order.description} · ${STAGE_LABELS[order.stage]} · due ${order.dueDate}`}
                trailing={
                  <>
                    <PendingBadge orderId={order.id} />
                    <OverdueBadge overdue={order.overdue} />
                    <span>{formatMoney(order.balanceDueMinor, order.currencyCode)}</span>
                  </>
                }
              />
            ))}
          </div>
          <ListPagination
            page={page}
            pageSize={PAGE_SIZE}
            hasMore={hasMore}
            basePath="/orders"
            params={{ view, query: filters.query }}
          />
        </>
      ) : (
        <EmptyState
          title="No matching orders"
          description="Create an order once a customer is ready."
          actionHref="/orders/new"
          actionLabel="Create order"
        />
      )}
    </main>
  );
}
