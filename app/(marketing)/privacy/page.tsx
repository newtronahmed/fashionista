import type { Metadata } from "next";
import { site } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Fashionista handles account, measurement, and contact data.",
};

/** Short privacy outline — not a legal substitute for counsel review. */
export default function PrivacyPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Legal</p>
      <h1>Privacy Policy</h1>
      <p>
        Fashionista uses your phone number as the primary account identity. Measurement data and
        customer records stay scoped to the accounts you authorize. We do not sell contact lists or
        bulk-upload device contacts.
      </p>
      <p>
        This public site does not collect order data. Questions:{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
      </p>
    </article>
  );
}
