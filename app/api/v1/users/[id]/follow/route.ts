import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { followUser, unfollowUser } from "@/lib/db/queries/social";

type RouteContext = { params: Promise<{ id: string }> };

/** Follows a user profile. */
export async function POST(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    await followUser(user.id, (await params).id);
    return jsonOk({ ok: true }, 201);
  } catch (error) {
    return jsonError(error);
  }
}

/** Unfollows a user profile. */
export async function DELETE(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    await unfollowUser(user.id, (await params).id);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
