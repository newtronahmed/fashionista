import type { Metadata } from "next";
import { site } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: "About Us",
  description: site.tagline,
};

/** Short About page using the marketing brand description. */
export default function AboutPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">StitchDesk</p>
      <h1>About Us</h1>
      <p>{site.tagline}</p>
      <p>
        We build tools for tailors and boutique owners who still run the shop from notebooks,
        WhatsApp threads, and memory. StitchDesk keeps measurements, orders, and invoices in one
        calm dashboard.
      </p>
    </article>
  );
}
