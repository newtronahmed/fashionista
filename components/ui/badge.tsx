import type { ReactNode } from "react";

type BadgeTone = "overdue" | "pending" | "synced" | "overpaid" | "stage";

type BadgeProps = {
  tone: BadgeTone;
  children: ReactNode;
};

/** Compact status chip for overdue, sync, and stage states. */
export function Badge({ tone, children }: BadgeProps) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
