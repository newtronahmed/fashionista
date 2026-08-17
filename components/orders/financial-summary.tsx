import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { formatMoney } from "@/lib/domain/format-money";

type FinancialSummaryProps = {
  totalPriceMinor: number;
  estimatedCostsMinor: number;
  amountPaidMinor: number;
  balanceDueMinor: number;
  profitMinor: number;
  overpaid: boolean;
  currencyCode: string;
};

/** Shows the complete order financial picture without extra navigation. */
export function FinancialSummary(props: FinancialSummaryProps) {
  const money = (amount: number) => formatMoney(amount, props.currencyCode);
  return (
    <section className="stack">
      <div className="app-header">
        <h2 className="subtitle">Financial summary</h2>
        {props.overpaid ? <Badge tone="overpaid">Overpaid</Badge> : null}
      </div>
      <div className="stats-grid">
        <StatCard label="Order total" value={money(props.totalPriceMinor)} />
        <StatCard label="Paid" value={money(props.amountPaidMinor)} tone="success" />
        <StatCard
          label="Balance due"
          value={money(props.balanceDueMinor)}
          tone={props.balanceDueMinor > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Profit"
          value={money(props.profitMinor)}
          tone={props.profitMinor < 0 ? "danger" : "success"}
        />
      </div>
    </section>
  );
}
