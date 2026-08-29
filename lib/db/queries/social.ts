import "server-only";
import { and, desc, eq, ilike, inArray, notInArray, or, sql } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import { profiles, userAccounts } from "@/lib/db/schema/auth";
import { mediaAssets } from "@/lib/db/schema/media";
import { notificationPreferences } from "@/lib/db/schema/notifications";
import {
  follows,
  postComments,
  postLikes,
  postReposts,
  socialPosts,
} from "@/lib/db/schema/social";
import { withReadUrls } from "@/lib/media/signed-url";
import { canViewProfile } from "@/lib/domain/social-visibility";
import { extractHashtags } from "@/lib/domain/hashtags";

export type CreatePostInput = {
  caption: string;
  photoAssetIds?: string[];
  createdFromOrderId?: string | null;
};

/** Creates a social post and optionally attaches existing media assets. */
export async function createPost(authorUserId: string, input: CreatePostInput) {
  const [post] = await db
    .insert(socialPosts)
    .values({
      authorUserId,
      caption: input.caption,
      createdFromOrderId: input.createdFromOrderId ?? null,
    })
    .returning();
  if (input.photoAssetIds?.length) {
    await db
      .update(mediaAssets)
      .set({ postId: post.id, purpose: "post" })
      .where(
        and(
          eq(mediaAssets.ownerUserId, authorUserId),
          inArray(mediaAssets.id, input.photoAssetIds),
        ),
      );
  }
  return post;
}

/** Returns following or suggested feed items with engagement counts. */
export async function getFeed(
  viewerUserId: string,
  mode: "following" | "suggested" = "following",
  limit = 30,
  offset = 0,
) {
  const [followed, privateProfiles] = await Promise.all([
    db
      .select({ id: follows.followingUserId })
      .from(follows)
      .where(eq(follows.followerUserId, viewerUserId)),
    db
      .select({ userId: notificationPreferences.userId })
      .from(notificationPreferences)
      .where(eq(notificationPreferences.profilePublic, false)),
  ]);
  const followedIds = followed.map((row) => row.id);
  const privateIds = privateProfiles.map((row) => row.userId);

  // Private accounts stay out of the suggested feed unless the viewer follows them.
  const suggestedExcluded = [...new Set([viewerUserId, ...followedIds, ...privateIds])];
  const authorFilter =
    mode === "following"
      ? followedIds.length
        ? inArray(socialPosts.authorUserId, followedIds)
        : sql`false`
      : notInArray(socialPosts.authorUserId, suggestedExcluded);

  const posts = await db
    .select({
      post: socialPosts,
      displayName: profiles.displayName,
      businessName: profiles.businessName,
    })
    .from(socialPosts)
    .leftJoin(profiles, eq(profiles.userId, socialPosts.authorUserId))
    .where(authorFilter)
    .orderBy(desc(socialPosts.createdAt))
    .limit(limit)
    .offset(offset);

  return enrichPosts(viewerUserId, posts);
}

/** Returns trending hashtags from recent post captions. */
export async function getTrendingHashtags(limit = 12) {
  const posts = await db
    .select({ caption: socialPosts.caption })
    .from(socialPosts)
    .orderBy(desc(socialPosts.createdAt))
    .limit(200);
  const counts = new Map<string, number>();
  for (const { caption } of posts) {
    for (const tag of extractHashtags(caption)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }));
}

export type ExploreFilter = "all" | "designers" | "customers" | "hashtags";

/** Search people or grid posts for the explore surface. */
export async function exploreContent(
  viewerUserId: string,
  query = "",
  filter: ExploreFilter = "all",
  limit = 60,
) {
  const trimmed = query.trim();
  const [followed, privateProfiles] = await Promise.all([
    db
      .select({ id: follows.followingUserId })
      .from(follows)
      .where(eq(follows.followerUserId, viewerUserId)),
    db
      .select({ userId: notificationPreferences.userId })
      .from(notificationPreferences)
      .where(eq(notificationPreferences.profilePublic, false)),
  ]);
  const followedIds = new Set(followed.map((row) => row.id));
  const privateIds = new Set(privateProfiles.map((row) => row.userId));

  const people =
    filter === "hashtags"
      ? []
      : await db
          .select({
            id: userAccounts.id,
            role: userAccounts.role,
            displayName: profiles.displayName,
            businessName: profiles.businessName,
            bio: profiles.bio,
          })
          .from(userAccounts)
          .leftJoin(profiles, eq(profiles.userId, userAccounts.id))
          .where(
            and(
              trimmed
                ? or(
                    ilike(profiles.displayName, `%${trimmed}%`),
                    ilike(profiles.businessName, `%${trimmed}%`),
                  )
                : sql`true`,
              filter === "designers" ? eq(userAccounts.role, "designer") : undefined,
              filter === "customers" ? eq(userAccounts.role, "customer") : undefined,
            ),
          )
          .orderBy(desc(userAccounts.createdAt))
          .limit(20);

  const visiblePeople = people.filter((person) => {
    if (person.id === viewerUserId) return true;
    if (followedIds.has(person.id)) return true;
    return !privateIds.has(person.id);
  });

  const suggestedExcluded = [...new Set([viewerUserId, ...followedIds, ...privateIds])];
  const captionFilter =
    filter === "hashtags" && trimmed
      ? ilike(socialPosts.caption, `%#${trimmed.replace(/^#/, "")}%`)
      : trimmed
        ? ilike(socialPosts.caption, `%${trimmed}%`)
        : undefined;

  const gridPosts = await db
    .select({
      post: socialPosts,
      displayName: profiles.displayName,
      businessName: profiles.businessName,
    })
    .from(socialPosts)
    .leftJoin(profiles, eq(profiles.userId, socialPosts.authorUserId))
    .where(
      and(
        notInArray(socialPosts.authorUserId, suggestedExcluded),
        captionFilter,
      ),
    )
    .orderBy(desc(socialPosts.createdAt))
    .limit(limit);

  const enriched = await enrichPosts(viewerUserId, gridPosts);
  const grid = enriched.filter((post) => post.photos?.some((photo) => photo.url));

  return {
    people: visiblePeople,
    grid,
    hashtags: await getTrendingHashtags(),
  };
}

/** Lists posts a user has liked. */
export async function listLikedPosts(viewerUserId: string, userId: string, limit = 30) {
  const liked = await db
    .select({ postId: postLikes.postId })
    .from(postLikes)
    .where(eq(postLikes.userId, userId))
    .orderBy(desc(postLikes.createdAt))
    .limit(limit);
  if (!liked.length) return [];
  const ids = liked.map((row) => row.postId);
  const posts = await db
    .select({
      post: socialPosts,
      displayName: profiles.displayName,
      businessName: profiles.businessName,
    })
    .from(socialPosts)
    .leftJoin(profiles, eq(profiles.userId, socialPosts.authorUserId))
    .where(inArray(socialPosts.id, ids))
    .orderBy(desc(socialPosts.createdAt));
  return enrichPosts(viewerUserId, posts);
}

/** Loads a public profile plus recent posts and follow counts. */
export async function getPublicProfile(viewerUserId: string, userId: string) {
  const [account] = await db
    .select({
      id: userAccounts.id,
      role: userAccounts.role,
      email: userAccounts.email,
      displayName: profiles.displayName,
      businessName: profiles.businessName,
      bio: profiles.bio,
      location: profiles.location,
    })
    .from(userAccounts)
    .leftJoin(profiles, eq(profiles.userId, userAccounts.id))
    .where(eq(userAccounts.id, userId))
    .limit(1);
  if (!account) throw new ApiError(404, "USER_NOT_FOUND", "Profile not found.");

  const [[followerCount], [followingCount], isFollowing, posts, preferences] =
    await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(follows)
        .where(eq(follows.followingUserId, userId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(follows)
        .where(eq(follows.followerUserId, userId)),
      db.query.follows.findFirst({
        where: and(
          eq(follows.followerUserId, viewerUserId),
          eq(follows.followingUserId, userId),
        ),
      }),
      db
        .select({
          post: socialPosts,
          displayName: profiles.displayName,
          businessName: profiles.businessName,
        })
        .from(socialPosts)
        .leftJoin(profiles, eq(profiles.userId, socialPosts.authorUserId))
        .where(eq(socialPosts.authorUserId, userId))
        .orderBy(desc(socialPosts.createdAt))
        .limit(30),
      db.query.notificationPreferences.findFirst({
        where: eq(notificationPreferences.userId, userId),
      }),
    ]);

  const isFollowingViewer = Boolean(isFollowing);
  if (
    !canViewProfile({
      profilePublic: preferences?.profilePublic ?? true,
      isOwner: viewerUserId === userId,
      isFollowing: isFollowingViewer,
    })
  ) {
    throw new ApiError(403, "PROFILE_PRIVATE", "This profile is private.");
  }

  return {
    profile: account,
    followerCount: followerCount?.count ?? 0,
    followingCount: followingCount?.count ?? 0,
    isFollowing: isFollowingViewer,
    posts: await enrichPosts(viewerUserId, posts),
    email: viewerUserId === userId ? account.email : null,
  };
}

/** Follows another user; ignores self-follow. */
export async function followUser(followerUserId: string, followingUserId: string) {
  if (followerUserId === followingUserId) {
    throw new ApiError(400, "SELF_FOLLOW", "You cannot follow yourself.");
  }
  await db
    .insert(follows)
    .values({ followerUserId, followingUserId })
    .onConflictDoNothing();
}

/** Unfollows a user. */
export async function unfollowUser(followerUserId: string, followingUserId: string) {
  await db
    .delete(follows)
    .where(
      and(
        eq(follows.followerUserId, followerUserId),
        eq(follows.followingUserId, followingUserId),
      ),
    );
}

/** Likes a post idempotently. */
export async function likePost(userId: string, postId: string) {
  await ensurePost(postId);
  await db.insert(postLikes).values({ userId, postId }).onConflictDoNothing();
}

/** Removes a like. */
export async function unlikePost(userId: string, postId: string) {
  await db
    .delete(postLikes)
    .where(and(eq(postLikes.userId, userId), eq(postLikes.postId, postId)));
}

/** Adds a comment on a post. */
export async function commentOnPost(userId: string, postId: string, body: string) {
  await ensurePost(postId);
  const [comment] = await db
    .insert(postComments)
    .values({ userId, postId, body })
    .returning();
  return comment;
}

/** Creates a repost edge for the viewer. */
export async function repostPost(userId: string, postId: string) {
  await ensurePost(postId);
  const [repost] = await db
    .insert(postReposts)
    .values({ userId, postId })
    .onConflictDoNothing()
    .returning();
  return repost;
}

async function ensurePost(postId: string) {
  const post = await db.query.socialPosts.findFirst({
    where: eq(socialPosts.id, postId),
  });
  if (!post) throw new ApiError(404, "POST_NOT_FOUND", "Post not found.");
  return post;
}

async function enrichPosts(
  viewerUserId: string,
  rows: Array<{
    post: typeof socialPosts.$inferSelect;
    displayName: string | null;
    businessName: string | null;
  }>,
) {
  if (!rows.length) return [];
  const ids = rows.map(({ post }) => post.id);
  const [likes, comments, reposts, viewerLikes, photoRows] = await Promise.all([
    db
      .select({ postId: postLikes.postId, count: sql<number>`count(*)::int` })
      .from(postLikes)
      .where(inArray(postLikes.postId, ids))
      .groupBy(postLikes.postId),
    db
      .select({ postId: postComments.postId, count: sql<number>`count(*)::int` })
      .from(postComments)
      .where(inArray(postComments.postId, ids))
      .groupBy(postComments.postId),
    db
      .select({ postId: postReposts.postId, count: sql<number>`count(*)::int` })
      .from(postReposts)
      .where(inArray(postReposts.postId, ids))
      .groupBy(postReposts.postId),
    db
      .select({ postId: postLikes.postId })
      .from(postLikes)
      .where(and(eq(postLikes.userId, viewerUserId), inArray(postLikes.postId, ids))),
    db
      .select()
      .from(mediaAssets)
      .where(and(inArray(mediaAssets.postId, ids), eq(mediaAssets.purpose, "post"))),
  ]);
  const photosWithUrls = await withReadUrls(photoRows);
  const photosByPost = photosWithUrls.reduce((map, photo) => {
    if (!photo.postId) return map;
    const list = map.get(photo.postId) ?? [];
    list.push({ id: photo.id, url: photo.url, contentType: photo.contentType });
    map.set(photo.postId, list);
    return map;
  }, new Map<string, Array<{ id: string; url: string | null; contentType: string }>>());
  const likeMap = new Map(likes.map((row) => [row.postId, row.count]));
  const commentMap = new Map(comments.map((row) => [row.postId, row.count]));
  const repostMap = new Map(reposts.map((row) => [row.postId, row.count]));
  const liked = new Set(viewerLikes.map((row) => row.postId));
  return rows.map(({ post, displayName, businessName }) => ({
    ...post,
    displayName,
    businessName,
    likeCount: likeMap.get(post.id) ?? 0,
    commentCount: commentMap.get(post.id) ?? 0,
    repostCount: repostMap.get(post.id) ?? 0,
    likedByViewer: liked.has(post.id),
    photos: photosByPost.get(post.id) ?? [],
  }));
}
