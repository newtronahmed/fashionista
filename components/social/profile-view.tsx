"use client";

import Link from "next/link";
import { useState } from "react";
import { FollowButton } from "@/components/social/follow-button";
import { ProfileMenu } from "@/components/social/profile-menu";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

type ProfilePost = {
  id: string;
  photos?: Array<{ id: string; url: string | null }>;
};

type ProfileViewProps = {
  profileId: string;
  viewerId: string;
  viewerRole: "designer" | "customer";
  displayName: string;
  businessName: string | null;
  bio: string | null;
  email: string | null;
  handle: string;
  followerCount: number;
  followingCount: number;
  postCount: number;
  isOwner: boolean;
  isFollowing: boolean;
  posts: ProfilePost[];
  likedPosts: ProfilePost[];
};

/** Profile hero, stats, tabs, and photo grid. */
export function ProfileView(props: ProfileViewProps) {
  const [tab, setTab] = useState<"posts" | "replies" | "likes">("posts");

  async function shareProfile() {
    const url = `${window.location.origin}/u/${props.profileId}`;
    if (navigator.share) {
      await navigator.share({ title: props.displayName, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  }

  const gridPosts =
    tab === "likes" ? props.likedPosts : tab === "posts" ? props.posts : [];

  return (
    <>
      <header className="app-header">
        <h1 className="subtitle">@{props.handle}</h1>
        {props.isOwner ? <ProfileMenu role={props.viewerRole} /> : null}
      </header>

      <section className="profile-hero">
        <Avatar
          name={props.displayName}
          size={80}
          className="profile-hero__avatar"
        />
        <h2 className="subtitle">{props.displayName}</h2>
        <p className="meta">@{props.handle}</p>
        {props.email ? <p className="meta">{props.email}</p> : null}
        {props.bio ? <p className="muted" style={{ marginTop: "0.5rem" }}>{props.bio}</p> : null}
      </section>

      <div className="profile-stats">
        <div className="profile-stat">
          <p className="profile-stat__value">{props.postCount}</p>
          <p className="profile-stat__label">Posts</p>
        </div>
        <div className="profile-stat">
          <p className="profile-stat__value">{props.followerCount}</p>
          <p className="profile-stat__label">Followers</p>
        </div>
        <div className="profile-stat">
          <p className="profile-stat__value">{props.followingCount}</p>
          <p className="profile-stat__label">Following</p>
        </div>
      </div>

      <div className="profile-actions">
        {props.isOwner ? (
          <>
            <Button asChild variant="secondary">
              <Link
                href={
                  props.viewerRole === "customer" ? "/measurements" : "/home"
                }
              >
                {props.viewerRole === "customer" ? "My measurements" : "Studio"}
              </Link>
            </Button>
            <div className="profile-actions__row">
              <Button asChild variant="secondary">
                <Link href="/settings/business">Edit profile</Link>
              </Button>
              <Button variant="secondary" onClick={shareProfile}>
                Share profile
              </Button>
            </div>
          </>
        ) : (
          <FollowButton userId={props.profileId} initiallyFollowing={props.isFollowing} />
        )}
      </div>

      <div className="profile-tabs">
        <button
          type="button"
          className={`profile-tab${tab === "posts" ? " is-active" : ""}`}
          onClick={() => setTab("posts")}
        >
          Posts
        </button>
        <button
          type="button"
          className={`profile-tab${tab === "replies" ? " is-active" : ""}`}
          onClick={() => setTab("replies")}
        >
          Replies
        </button>
        <button
          type="button"
          className={`profile-tab${tab === "likes" ? " is-active" : ""}`}
          onClick={() => setTab("likes")}
        >
          Likes
        </button>
      </div>

      {tab === "replies" ? (
        <section className="social-empty">
          <p className="muted">Replies will show here soon.</p>
        </section>
      ) : gridPosts.length ? (
        <div className="profile-grid">
          {gridPosts.map((post) => {
            const photo = post.photos?.find((p) => p.url);
            if (!photo?.url) return null;
            return (
              <Link key={post.id} href="/feed" className="profile-grid__cell pressable">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="" />
              </Link>
            );
          })}
        </div>
      ) : (
        <section className="social-empty">
          <div className="social-empty__icon" aria-hidden>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
          <h2 className="subtitle">No posts yet</h2>
          <p className="muted">Share your first look with the community</p>
          {props.isOwner ? (
            <Button asChild>
              <Link href="/posts/new">Create post</Link>
            </Button>
          ) : null}
        </section>
      )}
    </>
  );
}
