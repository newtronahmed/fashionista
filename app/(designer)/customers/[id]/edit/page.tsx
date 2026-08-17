import { requireRole } from "@/lib/auth/guards";
import { getCustomer } from "@/lib/db/queries/customers";
import { CustomerForm } from "@/components/customers/customer-form";
import { AppHeader } from "@/components/ui/app-header";

export const dynamic = "force-dynamic";

/** Renders a scoped customer editing form. */
export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("designer");
  const customer = await getCustomer(user.id, (await params).id);
  return (
    <main className="shell stack">
      <AppHeader title="Edit customer" backHref={`/customers/${customer.id}`} />
      <CustomerForm initial={customer} />
    </main>
  );
}
