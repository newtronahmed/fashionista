import { ProfileView } from "@/components/social/profile-view";
import { ApiError } from "@/lib/api/errors";
import { requireSession } from "@/lib/auth/guards";
import { getPublicProfile, listLikedPosts } from "@/lib/db/queries/social";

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
          <h1 className="title">Private profile</h1>
          <p className="muted">Follow this designer to see their profile and posts.</p>
        </main>
      );
    }
    throw error;
  }

  const likedPosts =
    viewer.id === profileId ? await listLikedPosts(viewer.id, profileId) : [];

  const displayName =
    profile.profile.displayName ?? profile.profile.businessName ?? "Fashionista user";
  const handle = (profile.profile.businessName ?? profile.profile.displayName ?? "user")
    .toLowerCase()
    .replace(/\s+/g, "");

  return (
    <main className="shell stack">
      <ProfileView
        profileId={profileId}
        viewerId={viewer.id}
        viewerRole={viewer.role === "customer" ? "customer" : "designer"}
        displayName={displayName}
        businessName={profile.profile.businessName}
        bio={profile.profile.bio}
        email={profile.email}
        handle={handle}
        followerCount={profile.followerCount}
        followingCount={profile.followingCount}
        postCount={profile.posts.length}
        isOwner={viewer.id === profileId}
        isFollowing={profile.isFollowing}
        posts={profile.posts}
        likedPosts={likedPosts}
      />
    </main>
  );
}
