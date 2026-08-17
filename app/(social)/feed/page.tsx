import Link from "next/link";
import { PostCard } from "@/components/social/post-card";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/ui/app-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { requireSession } from "@/lib/auth/guards";
import { getFeed } from "@/lib/db/queries/social";

export const dynamic = "force-dynamic";

/** Following + suggested discovery feed. */
export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const user = await requireSession();
  const mode = (await searchParams).mode === "suggested" ? "suggested" : "following";
  const items = await getFeed(user.id, mode, 30, 0);
  return (
    <main className="shell stack">
      <AppHeader
        title="Feed"
        trailing={
          user.role === "designer" ? (
            <Button asChild>
              <Link href="/posts/new">New</Link>
            </Button>
          ) : undefined
        }
      />
      <SegmentedControl
        value={mode}
        options={[
          { value: "following", label: "Following", href: "/feed?mode=following" },
          { value: "suggested", label: "Suggested", href: "/feed?mode=suggested" },
        ]}
      />
      {items.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {!items.length ? (
        <section className="card stack">
          <h2 className="subtitle">
            {mode === "following" ? "Your feed is quiet" : "No suggested posts yet"}
          </h2>
          <p className="muted">
            {mode === "following"
              ? "Follow designers to fill your feed, or browse suggestions."
              : "Check back soon for collections and sneak peeks."}
          </p>
          {mode === "following" ? (
            <Button asChild variant="secondary">
              <Link href="/feed?mode=suggested">See suggested</Link>
            </Button>
          ) : null}
        </section>
      ) : null}
    </main>
  );
}
