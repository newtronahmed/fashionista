import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { likePost, unlikePost } from "@/lib/db/queries/social";
import { socialPosts } from "@/lib/db/schema/social";
import { eq } from "drizzle-orm";
import { emitSocialEvent } from "@/lib/notifications/emitters";

type RouteContext = { params: Promise<{ id: string }> };

/** Likes a post. */
export async function POST(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    const postId = (await params).id;
    await likePost(user.id, postId);
    const post = await db.query.socialPosts.findFirst({ where: eq(socialPosts.id, postId) });
    if (post) {
      await emitSocialEvent({
        recipientUserId: post.authorUserId,
        actorUserId: user.id,
        actorLabel: "Someone",
        action: "liked your post",
        postId,
      });
    }
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}

/** Removes a like. */
export async function DELETE(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    await unlikePost(user.id, (await params).id);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
