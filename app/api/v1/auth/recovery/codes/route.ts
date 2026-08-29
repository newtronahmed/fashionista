import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import {
  countRemainingRecoveryCodes,
  generateRecoveryCodesForUser,
} from "@/lib/auth/recovery-service";

/** Returns how many unused recovery codes the signed-in user has left. */
export async function GET() {
  try {
    const user = await requireSession();
    return jsonOk({ remaining: await countRemainingRecoveryCodes(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}

/**
 * Generates a fresh set of one-time recovery codes. The plaintext codes are
 * returned exactly once; only hashes are persisted, so regenerate if lost.
 */
export async function POST() {
  try {
    const user = await requireSession();
    const codes = await generateRecoveryCodesForUser(user.id);
    return jsonOk({ codes });
  } catch (error) {
    return jsonError(error);
  }
}
