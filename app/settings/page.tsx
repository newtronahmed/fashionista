import { LogoutButton } from "@/components/auth/logout-button";
import { RecoveryCodes } from "@/components/auth/recovery-codes";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { SyncStatus } from "@/components/sync/sync-status";
import { AppHeader } from "@/components/ui/app-header";
import { ListRow } from "@/components/ui/list-row";
import { requireSession } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

/** Top-level settings hub. */
export default async function SettingsPage() {
  const user = await requireSession();
  return (
    <main className="shell stack">
      <AppHeader title="Settings" trailing={<NotificationBell />} />
      <SyncStatus />
      <nav className="stack" aria-label="Settings">
        <ListRow href="/settings/business" title="Business & profile" subtitle="Name, units, privacy" />
        <ListRow
          href="/settings/notifications"
          title="Notification preferences"
          subtitle="Choose what reaches this device"
        />
        <ListRow
          href="/settings/notifications/inbox"
          title="Notification inbox"
          subtitle="In-app alerts"
        />
        <ListRow href="/settings/export" title="Export CSV" subtitle="Customers and orders" />
        {user.role === "designer" ? (
          <ListRow href="/reports" title="Reports" subtitle="Revenue and outstanding" />
        ) : null}
      </nav>
      <RecoveryCodes />
      <LogoutButton />
    </main>
  );
}
