"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Offers a share-to-social CTA for completed or delivered orders. */
export function ShareToSocialButton({
  orderId,
  stage,
}: {
  orderId: string;
  stage: string;
}) {
  if (stage !== "completed" && stage !== "delivered") return null;
  return (
    <Button asChild variant="secondary">
      <Link href={`/posts/new?orderId=${orderId}`}>Share to social</Link>
    </Button>
  );
}
