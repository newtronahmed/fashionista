import type { Metadata } from "next";
import { site } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: "Contact",
  description: `Reach Fashionista at ${site.supportEmail} or ${site.supportPhone}.`,
};

/** Public contact details for support. */
export default function ContactPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Contact</p>
      <h1>Contact Us</h1>
      <p>
        Email{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> or call{" "}
        <a href="tel:+919994164140">{site.supportPhone}</a>.
      </p>
    </article>
  );
}
