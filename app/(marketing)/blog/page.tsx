import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description: "Stories and updates from StitchDesk for tailors and boutique owners.",
};

/** Placeholder blog listing until an editorial CMS exists. */
export default function BlogPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Resources</p>
      <h1>Blog</h1>
      <p>No posts yet. Check back soon for atelier tips, product updates, and customer stories.</p>
    </article>
  );
}
