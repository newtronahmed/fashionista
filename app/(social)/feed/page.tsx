import Link from "next/link";
import { Heart, Megaphone, Send } from "lucide-react";
import { PostCard } from "@/components/social/post-card";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/auth/guards";
import { getFeed } from "@/lib/db/queries/social";

export const dynamic = "force-dynamic";

/** Following feed with script wordmark header. */
export default async function FeedPage() {
  const user = await requireSession();
  const items = await getFeed(user.id, "following", 30, 0);

  return (
    <main className="shell stack">
      <header className="feed-header">
        <p className="wordmark-script">Fashionista</p>
        <div className="feed-header__actions">
          <Link href="/activity" className="post-social__action" aria-label="Activity">
            <Heart size={22} strokeWidth={1.8} aria-hidden />
          </Link>
          <button type="button" className="post-social__action" aria-label="Share app">
            <Send size={22} strokeWidth={1.8} aria-hidden />
          </button>
        </div>
      </header>

      {items.map((post) => (
        <PostCard key={post.id} post={post} viewerId={user.id} />
      ))}

      {!items.length ? (
        <section className="social-empty">
          <div className="social-empty__icon" aria-hidden>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
          <h2 className="subtitle">Your feed is quiet</h2>
          <p className="muted">Follow designers to fill your feed, or browse explore.</p>
          <Button asChild>
            <Link href="/explore">Explore looks</Link>
          </Button>
        </section>
      ) : null}

      <Link href="/about" className="sponsored-card pressable">
        <span className="sponsored-card__icon" aria-hidden>
          <Megaphone size={18} />
        </span>
        <div>
          <p className="meta">Sponsored</p>
          <p className="subtitle" style={{ fontSize: "0.9375rem" }}>
            Grow your atelier with Fashionista Premium
          </p>
        </div>
      </Link>
    </main>
  );
}
