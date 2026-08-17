import { requireRole } from "@/lib/auth/guards";
import { listCustomers } from "@/lib/db/queries/customers";
import { OrderForm } from "@/components/orders/order-form";
import { AppHeader } from "@/components/ui/app-header";

export const dynamic = "force-dynamic";

/** Renders customer-linked order creation. */
export default async function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  const user = await requireRole("designer");
  const customers = await listCustomers(user.id);
  return (
    <main className="shell stack">
      <AppHeader title="New order" backHref="/orders" />
      <OrderForm
        customers={customers.map(({ id, fullName }) => ({ id, fullName }))}
        initialCustomerId={(await searchParams).customerId}
      />
    </main>
  );
}
