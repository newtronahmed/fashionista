import { z } from "zod";
import { createSession } from "@/lib/auth/session";
import { verifyRecoveryCode } from "@/lib/auth/recovery-service";
import { jsonError, jsonOk } from "@/lib/api/json";

const verifySchema = z.object({
  phoneE164: z.string().min(7).max(32),
  code: z.string().trim().min(8).max(16),
});

/** Signs in with a one-time recovery code (fallback when OTP is unreachable). */
export async function POST(request: Request) {
  try {
    const input = verifySchema.parse(await request.json());
    const user = await verifyRecoveryCode(input.phoneE164, input.code);
    await createSession(user.id, user.onboardingComplete);
    return jsonOk({
      user: {
        id: user.id,
        phoneE164: user.phoneE164,
        role: user.role,
        onboardingComplete: user.onboardingComplete,
      },
      onboardingComplete: user.onboardingComplete,
    });
  } catch (error) {
    return jsonError(error);
  }
}
