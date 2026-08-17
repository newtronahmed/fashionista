import { eq } from "drizzle-orm";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { profiles } from "@/lib/db/schema/auth";

/** Returns the signed-in user's account and profile. */
export async function GET() {
  try {
    const user = await requireSession();
    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    });
    return jsonOk({ user, profile: profile ?? null });
  } catch (error) {
    return jsonError(error);
  }
}
