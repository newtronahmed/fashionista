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
      <p className="mkt-eyebrow">Fashionista</p>
      <h1>About Us</h1>
      <p>{site.tagline}</p>
      <p>
        We build for tailors and designers who still run the shop from notebooks, WhatsApp
        threads, and memory. Fashionista keeps customers, measurements, orders, and payments on
        the phone, and gives makers a feed to show the work.
      </p>
    </article>
  );
}
