import { ListRow } from "@/components/ui/list-row";
import { formatPhone } from "@/lib/phone/e164";

type CustomerCardProps = {
  customer: { id: string; fullName: string; phoneE164: string; tags: string[] };
};

/** Renders a concise customer summary suitable for touch lists. */
export function CustomerCard({ customer }: CustomerCardProps) {
  return (
    <ListRow
      href={`/customers/${customer.id}`}
      title={customer.fullName}
      subtitle={formatPhone(customer.phoneE164)}
      trailing={customer.tags.length ? <span className="meta">{customer.tags[0]}</span> : undefined}
    />
  );
}
