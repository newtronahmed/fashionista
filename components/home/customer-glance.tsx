import { StatCard } from "@/components/ui/stat-card";

type CustomerGlanceProps = {
  pendingShareCount: number;
  unreadNotifications: number;
};

/** Glanceable measurement and alert counts for the customer home. */
export function CustomerGlance({
  pendingShareCount,
  unreadNotifications,
}: CustomerGlanceProps) {
  return (
    <div className="stats-grid">
      <StatCard
        label="Share requests"
        value={String(pendingShareCount)}
        tone={pendingShareCount > 0 ? "warning" : "default"}
      />
      <StatCard
        label="Unread alerts"
        value={String(unreadNotifications)}
        tone={unreadNotifications > 0 ? "warning" : "default"}
      />
    </div>
  );
}
