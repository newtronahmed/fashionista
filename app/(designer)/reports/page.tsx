import { requireRole } from "@/lib/auth/guards";
import { getReportSummary } from "@/lib/db/queries/payments";
import { formatMoney } from "@/lib/domain/format-money";
import { AppHeader } from "@/components/ui/app-header";
import { StatCard } from "@/components/ui/stat-card";

export const dynamic = "force-dynamic";

/** Renders the designer's simple revenue and outstanding summary. */
export default async function ReportsPage() {
  const user = await requireRole("designer");
  const summary = await getReportSummary(user.id);
  return (
    <main className="shell stack">
      <AppHeader title="Reports" />
      <div className="stats-grid">
        <StatCard
          label="Total revenue"
          value={formatMoney(summary.totalRevenueMinor, summary.currencyCode)}
          tone="success"
        />
        <StatCard
          label="Outstanding balance"
          value={formatMoney(summary.outstandingBalanceMinor, summary.currencyCode)}
          tone={summary.outstandingBalanceMinor > 0 ? "warning" : "default"}
        />
      </div>
    </main>
  );
}
