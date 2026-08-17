import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { createPost } from "@/lib/db/queries/social";

const schema = z.object({
  caption: z.string().trim().min(1).max(2000),
  photoAssetIds: z.array(z.string().uuid()).max(10).default([]),
  createdFromOrderId: z.string().uuid().nullable().optional(),
});

/** Creates a social showcase post. */
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const parsed = schema.parse(await request.json());
    const post = await createPost(user.id, parsed);
    return jsonOk({ post }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
