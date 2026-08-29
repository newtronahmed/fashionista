import type { ReactNode } from "react";
import { AuthenticatedShell } from "@/components/nav/authenticated-shell";

/** Settings shell with social tab bar. */
export default function SettingsLayout({ children }: { children: ReactNode }) {
  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
