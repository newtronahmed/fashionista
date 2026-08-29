import { z } from "zod";
import { createSession } from "@/lib/auth/session";
import { verifyOtp } from "@/lib/auth/otp-service";
import { jsonError, jsonOk } from "@/lib/api/json";

const verifySchema = z.object({
  phoneE164: z.string().min(7).max(32),
  code: z.string().regex(/^\d{6}$/),
  email: z.string().trim().email().max(254).optional(),
});

/** Verifies an OTP and establishes an opaque cookie session. */
export async function POST(request: Request) {
  try {
    const input = verifySchema.parse(await request.json());
    const user = await verifyOtp(input.phoneE164, input.code, input.email);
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
