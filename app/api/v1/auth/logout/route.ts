import { revokeSession } from "@/lib/auth/session";
import { jsonError } from "@/lib/api/json";

/** Revokes the active session. */
export async function POST() {
  try {
    await revokeSession();
    return new Response(null, { status: 204 });
  } catch (error) {
    return jsonError(error);
  }
}
