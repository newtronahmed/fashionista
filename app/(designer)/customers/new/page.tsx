import { CustomerForm } from "@/components/customers/customer-form";
import { AppHeader } from "@/components/ui/app-header";

/** Renders manual and single-contact customer creation. */
export default function NewCustomerPage() {
  return (
    <main className="shell stack">
      <AppHeader title="New customer" backHref="/customers" />
      <CustomerForm />
    </main>
  );
}
