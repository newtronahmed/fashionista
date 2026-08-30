import type { Metadata } from "next";
import { site } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms of use for the Fashionista marketing site and application.",
};

/** Short terms stub for the public site. */
export default function TermsPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Legal</p>
      <h1>Terms</h1>
      <p>
        Fashionista is for tailors, made-to-order designers, and their customers to keep
        measurements, orders, payments, and related records. Early access is free. Paid plans
        are not offered yet.
      </p>
      <p>
        Workspace money inside the app may use GH¢ or another currency you set. Contact{" "}
        {site.supportEmail} if you have questions about these terms.
      </p>
    </article>
  );
}
