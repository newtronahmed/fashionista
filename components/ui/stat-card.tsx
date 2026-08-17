type StatTone = "default" | "danger" | "warning" | "success";

type StatCardProps = {
  label: string;
  value: string;
  tone?: StatTone;
};

const toneClass: Record<StatTone, string> = {
  default: "",
  danger: "stat-card--danger",
  warning: "stat-card--warning",
  success: "stat-card--success",
};

/** Label + value tile for glanceable money and counts (hairline, no filled card). */
export function StatCard({ label, value, tone = "default" }: StatCardProps) {
  return (
    <article className={`stat-card ${toneClass[tone]}`.trim()}>
      <p className="meta">{label}</p>
      <p className="stat-card__value">{value}</p>
    </article>
  );
}
