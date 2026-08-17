"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { listPendingMutations } from "@/lib/sync/queue";

/** Shows a pending sync badge when the order has queued offline mutations. */
export function PendingBadge({ orderId }: { orderId: string }) {
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void listPendingMutations().then((items) => {
      setPending(
        items.some((item) => {
          const payload = item.payload as { orderId?: string };
          return payload.orderId === orderId;
        }),
      );
    });
  }, [orderId]);

  if (!pending) return null;
  return <Badge tone="pending">Pending</Badge>;
}
