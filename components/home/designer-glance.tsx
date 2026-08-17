import { StatCard } from "@/components/ui/stat-card";
import { formatMoney } from "@/lib/domain/format-money";

type DesignerGlanceProps = {
  overdueCount: number;
  outstandingMinor: number;
  currencyCode?: string;
};

/** Glanceable overdue and outstanding totals for the designer home. */
export function DesignerGlance({
  overdueCount,
  outstandingMinor,
  currencyCode = "GHS",
}: DesignerGlanceProps) {
  return (
    <div className="stats-grid">
      <StatCard
        label="Overdue orders"
        value={String(overdueCount)}
        tone={overdueCount > 0 ? "danger" : "default"}
      />
      <StatCard
        label="Outstanding"
        value={formatMoney(outstandingMinor, currencyCode)}
        tone={outstandingMinor > 0 ? "warning" : "success"}
      />
    </div>
  );
}
