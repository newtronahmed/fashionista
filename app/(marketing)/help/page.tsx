import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: "Help Center",
  description: "Get help with Fashionista accounts, orders, and measurement sharing.",
};

/** Help Center placeholder with a path to human support. */
export default function HelpPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Resources</p>
      <h1>Help Center</h1>
      <p>
        Written guides are not up yet. For sign-in, orders, or measurement sharing, write to{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> or visit{" "}
        <Link href="/contact">Contact</Link>.
      </p>
    </article>
  );
}
