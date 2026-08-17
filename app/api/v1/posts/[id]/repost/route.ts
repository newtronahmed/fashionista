import { eq } from "drizzle-orm";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { repostPost } from "@/lib/db/queries/social";
import { socialPosts } from "@/lib/db/schema/social";
import { emitSocialEvent } from "@/lib/notifications/emitters";

type RouteContext = { params: Promise<{ id: string }> };

/** Reposts a social post. */
export async function POST(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    const postId = (await params).id;
    const repost = await repostPost(user.id, postId);
    const post = await db.query.socialPosts.findFirst({ where: eq(socialPosts.id, postId) });
    if (post) {
      await emitSocialEvent({
        recipientUserId: post.authorUserId,
        actorUserId: user.id,
        actorLabel: "Someone",
        action: "reposted your work",
        postId,
      });
    }
    return jsonOk({ repost }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
