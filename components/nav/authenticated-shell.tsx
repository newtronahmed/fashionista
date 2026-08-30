import "server-only";
import type { ReactNode } from "react";
import { AppNav } from "@/components/nav/app-nav";
import { OfflineNotice } from "@/components/sync/offline-notice";
import { requireSession } from "@/lib/auth/guards";
import { getSettings } from "@/lib/db/queries/settings";
import { countUnreadNotifications } from "@/lib/notifications/service";

/** Loads session, profile label, and unread count for the social tab bar. */
export async function getNavContext(userId: string) {
  const [settings, alertsCount] = await Promise.all([
    getSettings(userId),
    countUnreadNotifications(userId),
  ]);
  const profileName =
    settings.account?.displayName ||
    settings.account?.businessName ||
    "Fashionista";
  return { profileName, alertsCount };
}

/** Authenticated shell with offline banner and social tab bar. */
export async function AuthenticatedShell({ children }: { children: ReactNode }) {
  const user = await requireSession();
  const { profileName, alertsCount } = await getNavContext(user.id);
  return (
    <>
      <OfflineNotice />
      {children}
      <AppNav profileName={profileName} alertsCount={alertsCount} />
    </>
  );
}
