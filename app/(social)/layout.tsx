import type { ReactNode } from "react";
import { AppNav } from "@/components/nav/app-nav";
import { OfflineNotice } from "@/components/sync/offline-notice";
import { requireSession } from "@/lib/auth/guards";
import { countUnreadNotifications } from "@/lib/notifications/service";

/** Shared chrome for social feed and profile routes. */
export default async function SocialLayout({ children }: { children: ReactNode }) {
  const user = await requireSession();
  const alertsCount =
    user.role === "customer" ? await countUnreadNotifications(user.id) : 0;
  return (
    <>
      <OfflineNotice />
      {children}
      <AppNav
        role={user.role === "customer" ? "customer" : "designer"}
        alertsCount={alertsCount}
      />
    </>
  );
}
