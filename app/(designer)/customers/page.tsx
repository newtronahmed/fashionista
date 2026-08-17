import Link from "next/link";
import { requireRole } from "@/lib/auth/guards";
import { listCustomers } from "@/lib/db/queries/customers";
import { CustomerCard } from "@/components/customers/customer-card";
import { TagFilter } from "@/components/customers/tag-filter";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/ui/app-header";
import { SearchField } from "@/components/ui/search-field";
import { ListPagination } from "@/components/ui/list-pagination";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 50;

/** Renders searchable, tag-filtered designer customers. */
export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; tag?: string; page?: string }>;
}) {
  const user = await requireRole("designer");
  const filters = await searchParams;
  const page = Math.max(1, Number(filters.page ?? "1") || 1);
  const items = await listCustomers(user.id, filters.query, filters.tag, {
    limit: PAGE_SIZE + 1,
    offset: (page - 1) * PAGE_SIZE,
  });
  const hasMore = items.length > PAGE_SIZE;
  const pageItems = items.slice(0, PAGE_SIZE);
  const tags = [...new Set(pageItems.flatMap((customer) => customer.tags))].sort();

  return (
    <main className="shell stack list-split">
      <AppHeader
        title="Customers"
        trailing={
          <Button asChild>
            <Link href="/customers/new">Add</Link>
          </Button>
        }
      />
      <form className="sticky-search">
        <SearchField
          id="customer-search"
          label="Search"
          defaultValue={filters.query}
          placeholder="Name or phone"
        />
      </form>
      <TagFilter tags={tags} />
      {pageItems.length ? (
        <>
          <div className="stack">
            {pageItems.map((customer) => (
              <CustomerCard key={customer.id} customer={customer} />
            ))}
          </div>
          <ListPagination
            page={page}
            pageSize={PAGE_SIZE}
            hasMore={hasMore}
            basePath="/customers"
            params={{ query: filters.query, tag: filters.tag }}
          />
        </>
      ) : (
        <EmptyState
          title="No customers yet"
          description="Create a customer manually or import one contact."
          actionHref="/customers/new"
          actionLabel="Add customer"
        />
      )}
    </main>
  );
}
