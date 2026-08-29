"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Share2,
  Scissors,
} from "lucide-react";
import { FollowButton } from "@/components/social/follow-button";
import { formatRelativeTime } from "@/lib/format/relative-time";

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
  createdAt?: string | Date;
  photos?: Array<{ id: string; url: string | null; contentType: string }>;
};

/** Renders one social post with icon actions and inline comment. */
export function PostCard({
  post,
  viewerId,
}: {
  post: PostCardData;
  viewerId: string;
}) {
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [showComment, setShowComment] = useState(false);
  const photos = post.photos ?? [];
  const isOwn = post.authorUserId === viewerId;
  const handle = (post.businessName ?? post.displayName ?? "user")
    .toLowerCase()
    .replace(/\s+/g, "");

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

  async function sharePost() {
    const url = `${window.location.origin}/feed`;
    if (navigator.share) {
      await navigator.share({ title: post.caption.slice(0, 80), url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  }

  return (
    <article className="post-social">
      {photos.map((photo) =>
        photo.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photo.id}
            src={photo.url}
            alt=""
            className="post-social__media"
          />
        ) : null,
      )}

      <div className="post-social__actions">
        <button
          type="button"
          className={`post-social__action${post.likedByViewer ? " is-active" : ""}`}
          disabled={busy}
          onClick={like}
          aria-label={post.likedByViewer ? "Unlike" : "Like"}
        >
          <Heart
            size={22}
            strokeWidth={post.likedByViewer ? 2.4 : 1.8}
            fill={post.likedByViewer ? "currentColor" : "none"}
            aria-hidden
          />
        </button>
        <button
          type="button"
          className="post-social__action"
          onClick={() => setShowComment(true)}
          aria-label="Comment"
        >
          <MessageCircle size={22} strokeWidth={1.8} aria-hidden />
        </button>
        <button
          type="button"
          className="post-social__action"
          disabled={busy}
          onClick={repost}
          aria-label="Repost"
        >
          <Repeat2 size={22} strokeWidth={1.8} aria-hidden />
        </button>
        <button
          type="button"
          className="post-social__action"
          onClick={sharePost}
          aria-label="Share"
        >
          <Share2 size={22} strokeWidth={1.8} aria-hidden />
        </button>
      </div>

      <p className="post-social__meta">
        {post.likeCount} likes · {post.repostCount} reposts
        {post.createdAt ? ` · ${formatRelativeTime(post.createdAt)}` : ""}
      </p>

      {post.caption ? <p>{post.caption}</p> : null}

      <div className="post-social__author">
        <Link href={`/u/${post.authorUserId}`} className="post-social__author-info">
          <strong>{post.displayName ?? "Designer"}</strong>
          <p className="post-social__handle">@{handle}</p>
        </Link>
        {post.businessName ? (
          <span className="badge-designer">
            <Scissors size={10} aria-hidden />
            Designer
          </span>
        ) : null}
        {!isOwn ? (
          <FollowButton userId={post.authorUserId} initiallyFollowing={false} compact />
        ) : null}
      </div>

      {(showComment || post.commentCount > 0) && (
        <div className="post-social__comment">
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment…"
            maxLength={1000}
            onFocus={() => setShowComment(true)}
          />
          <button
            type="button"
            className="composer-share"
            disabled={busy || !comment.trim()}
            onClick={submitComment}
          >
            Post
          </button>
        </div>
      )}
    </article>
  );
}
