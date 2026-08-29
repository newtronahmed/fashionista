import type { ReactNode } from "react";
import { AuthenticatedShell } from "@/components/nav/authenticated-shell";

/** Provides navigation around authenticated designer screens. */
export default function DesignerLayout({ children }: { children: ReactNode }) {
  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
