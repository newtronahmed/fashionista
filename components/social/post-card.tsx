"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export type PostCardData = {
  id: string;
  authorUserId: string;
  caption: string;
  displayName: string | null;
  businessName: string | null;
  likeCount: number;
  commentCount: number;
  repostCount: number;
  likedByViewer: boolean;
  photos?: Array<{ id: string; url: string | null; contentType: string }>;
};

/** Renders one social post with like/comment/repost actions. */
export function PostCard({ post }: { post: PostCardData }) {
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const photos = post.photos ?? [];

  async function like() {
    setBusy(true);
    await fetch(`/api/v1/posts/${post.id}/like`, {
      method: post.likedByViewer ? "DELETE" : "POST",
    });
    setBusy(false);
    router.refresh();
  }

  async function repost() {
    setBusy(true);
    await fetch(`/api/v1/posts/${post.id}/repost`, { method: "POST" });
    setBusy(false);
    router.refresh();
  }

  async function submitComment() {
    if (!comment.trim()) return;
    setBusy(true);
    await fetch(`/api/v1/posts/${post.id}/comments`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: comment }),
    });
    setComment("");
    setBusy(false);
    router.refresh();
  }

  return (
    <article className="card stack">
      <header>
        <Link href={`/u/${post.authorUserId}`}>
          <strong>{post.displayName ?? "Designer"}</strong>
        </Link>
        {post.businessName ? <p className="muted">{post.businessName}</p> : null}
      </header>
      {photos.map((photo) =>
        photo.url ? (
          // Presigned URLs rotate; native img avoids next/image remotePatterns churn.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photo.id}
            src={photo.url}
            alt=""
            style={{
              width: "100%",
              aspectRatio: "4 / 5",
              objectFit: "cover",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border)",
              background: "var(--surface-muted)",
            }}
          />
        ) : null,
      )}
      <p>{post.caption}</p>
      <p className="muted">
        {post.likeCount} likes · {post.commentCount} comments · {post.repostCount} reposts
      </p>
      <div className="chip-rail">
        <Button variant="secondary" disabled={busy} onClick={like}>
          {post.likedByViewer ? "Unlike" : "Like"}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={repost}>
          Repost
        </Button>
      </div>
      <label className="field">
        Comment
        <input value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} />
      </label>
      <Button variant="secondary" disabled={busy || !comment.trim()} onClick={submitComment}>
        Comment
      </Button>
    </article>
  );
}
