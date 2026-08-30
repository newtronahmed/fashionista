import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes from Fashionista for tailors and made-to-order designers.",
};

/** Placeholder blog listing until an editorial CMS exists. */
export default function BlogPage() {
  return (
    <article className="mkt-wrap mkt-inner">
      <p className="mkt-eyebrow">Resources</p>
      <h1>Blog</h1>
      <p>No posts yet. Check back for fitting-room notes and product updates.</p>
    </article>
  );
}
