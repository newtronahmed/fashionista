import { MeasurementForm } from "@/components/measurements/measurement-form";
import { AppHeader } from "@/components/ui/app-header";
import { requireRole } from "@/lib/auth/guards";
import { getCustomer } from "@/lib/db/queries/customers";
import { listCustomerMeasurements } from "@/lib/db/queries/measurements";
import { getMeasurementUnitPreference } from "@/lib/db/queries/settings";

export const dynamic = "force-dynamic";

/** Designer local measurement sets for one CRM customer. */
export default async function CustomerMeasurementsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("designer");
  const id = (await params).id;
  const [customer, sets, unit] = await Promise.all([
    getCustomer(user.id, id),
    listCustomerMeasurements(user.id, id),
    getMeasurementUnitPreference(user.id),
  ]);
  return (
    <main className="shell stack">
      <AppHeader title="Measurements" eyebrow={customer.fullName} backHref={`/customers/${customer.id}`} />
      <MeasurementForm customerId={customer.id} defaultUnit={unit} />
      <section className="card stack">
        <h2 className="subtitle">Saved sets</h2>
        {sets.map((set) => (
          <article key={set.id}>
            <strong>{set.label}</strong>
            <p className="muted">
              {set.unit} · {Object.keys(set.standardFields ?? {}).length} fields
            </p>
          </article>
        ))}
        {!sets.length ? <p className="muted">No measurement sets yet.</p> : null}
      </section>
    </main>
  );
}
