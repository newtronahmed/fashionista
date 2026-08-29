import type { ReactNode } from "react";
import { AuthenticatedShell } from "@/components/nav/authenticated-shell";

/** Shared chrome for social feed and profile routes. */
export default function SocialLayout({ children }: { children: ReactNode }) {
  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
