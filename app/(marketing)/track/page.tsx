import type { Metadata } from "next";
import Link from "next/link";
import { MarketingButton } from "@/components/marketing/button";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Sign in to Fashionista to view the status of your custom order.",
};

/** Public helper that does not expose order data without authentication. */
export default function TrackOrderPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Orders</p>
      <h1>Track your order</h1>
      <p>
        Order stages stay inside your Fashionista account. Sign in to see measurements, production
        progress, and payments. This public page never shows order details.
      </p>
      <MarketingButton asChild variant="primary">
        <Link href="/sign-in">Log in to track</Link>
      </MarketingButton>
    </article>
  );
}
