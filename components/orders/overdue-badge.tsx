import { Badge } from "@/components/ui/badge";

/** Renders a high-contrast overdue status when applicable. */
export function OverdueBadge({ overdue }: { overdue: boolean }) {
  if (!overdue) return null;
  return <Badge tone="overdue">Overdue</Badge>;
}
