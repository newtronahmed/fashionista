import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { getPublicProfile } from "@/lib/db/queries/social";

type RouteContext = { params: Promise<{ id: string }> };

/** Returns a public profile with posts and follow counts. */
export async function GET(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    return jsonOk(await getPublicProfile(user.id, (await params).id));
  } catch (error) {
    return jsonError(error);
  }
}
