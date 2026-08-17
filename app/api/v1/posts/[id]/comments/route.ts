import { z } from "zod";
import { eq } from "drizzle-orm";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { commentOnPost } from "@/lib/db/queries/social";
import { socialPosts } from "@/lib/db/schema/social";
import { emitSocialEvent } from "@/lib/notifications/emitters";

const schema = z.object({ body: z.string().trim().min(1).max(1000) });
type RouteContext = { params: Promise<{ id: string }> };

/** Adds a comment on a post. */
export async function POST(request: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    const postId = (await params).id;
    const parsed = schema.parse(await request.json());
    const comment = await commentOnPost(user.id, postId, parsed.body);
    const post = await db.query.socialPosts.findFirst({ where: eq(socialPosts.id, postId) });
    if (post) {
      await emitSocialEvent({
        recipientUserId: post.authorUserId,
        actorUserId: user.id,
        actorLabel: "Someone",
        action: "commented on your post",
        postId,
      });
    }
    return jsonOk({ comment }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
