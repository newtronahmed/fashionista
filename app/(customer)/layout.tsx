import type { ReactNode } from "react";
import { AuthenticatedShell } from "@/components/nav/authenticated-shell";

/** Provides shared navigation for customer-area routes (and shared /home). */
export default function CustomerLayout({ children }: { children: ReactNode }) {
  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
