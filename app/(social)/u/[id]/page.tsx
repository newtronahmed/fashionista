import { PostCard } from "@/components/social/post-card";
import { FollowButton } from "@/components/social/follow-button";
import { AppHeader } from "@/components/ui/app-header";
import { Avatar } from "@/components/ui/avatar";
import { ApiError } from "@/lib/api/errors";
import { requireSession } from "@/lib/auth/guards";
import { getPublicProfile } from "@/lib/db/queries/social";

export const dynamic = "force-dynamic";

/** Public social profile page. */
export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireSession();
  const profileId = (await params).id;
  let profile;
  try {
    profile = await getPublicProfile(viewer.id, profileId);
  } catch (error) {
    if (error instanceof ApiError && error.code === "PROFILE_PRIVATE") {
      return (
        <main className="shell stack">
          <AppHeader title="Private profile" backHref="/feed" />
          <p className="muted">Follow this designer to see their profile and posts.</p>
        </main>
      );
    }
    throw error;
  }
  const name = profile.profile.displayName ?? "StitchDesk user";
  return (
    <main className="shell stack">
      <AppHeader title={name} backHref="/feed" />
      <header className="card stack">
        <Avatar name={name} size={56} />
        {profile.profile.businessName ? <p className="subtitle">{profile.profile.businessName}</p> : null}
        {profile.profile.bio ? <p className="muted">{profile.profile.bio}</p> : null}
        <p className="meta">
          {profile.followerCount} followers · {profile.followingCount} following
        </p>
        {viewer.id !== profile.profile.id && (
          <FollowButton userId={profile.profile.id} initiallyFollowing={profile.isFollowing} />
        )}
      </header>
      {profile.posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </main>
  );
}
