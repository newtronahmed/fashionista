import type { ReactNode } from "react";
import { AppNav } from "@/components/nav/app-nav";
import { OfflineNotice } from "@/components/sync/offline-notice";

/** Provides navigation around authenticated designer screens. */
export default function DesignerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <OfflineNotice />
      {children}
      <AppNav role="designer" />
    </>
  );
}
