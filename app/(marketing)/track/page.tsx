import type { Metadata } from "next";
import Link from "next/link";
import { MarketingButton } from "@/components/marketing/button";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Sign in to StitchDesk to view the status of your tailoring or boutique orders.",
};

/** Public helper that does not expose order data without authentication. */
export default function TrackOrderPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Orders</p>
      <h1>Track your order</h1>
      <p>
        Order status is private to your StitchDesk account. Sign in to see measurements, production
        stages, and delivery updates — we never show order details on this public page.
      </p>
      <MarketingButton asChild variant="primary">
        <Link href="/sign-in">Log in to track</Link>
      </MarketingButton>
    </article>
  );
}
