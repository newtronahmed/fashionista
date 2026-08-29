import type { Metadata } from "next";
import { site } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms of use for the StitchDesk marketing site and application.",
};

/** Short terms stub for the public site. */
export default function TermsPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Legal</p>
      <h1>Terms</h1>
      <p>
        StitchDesk is provided for tailors and boutique owners to manage customers, orders, and
        related records. Marketing prices are displayed in Indian rupees; in-app operations may use
        other currencies depending on your workspace.
      </p>
      <p>
        A 30-day trial includes full listed features. Paid plans begin after you choose one inside
        your account. Contact {site.supportEmail} for questions about these terms.
      </p>
    </article>
  );
}
