import { requireRole } from "@/lib/auth/guards";
import { AppHeader } from "@/components/ui/app-header";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

/** CSV export actions for designer-owned CRM data. */
export default async function ExportPage() {
  await requireRole("designer");
  return (
    <main className="shell stack">
      <AppHeader title="Export" backHref="/settings" />
      <section className="card stack">
        <p className="muted">Download your CRM data as CSV for backups or spreadsheets.</p>
        <Button asChild>
          <a href="/api/v1/export/customers.csv">Download customers.csv</a>
        </Button>
        <Button asChild variant="secondary">
          <a href="/api/v1/export/orders.csv">Download orders.csv</a>
        </Button>
      </section>
    </main>
  );
}
