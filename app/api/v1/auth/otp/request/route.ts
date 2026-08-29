import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requestOtp } from "@/lib/auth/otp-service";

const requestSchema = z.object({
  phoneE164: z.string().min(7).max(32),
  email: z.string().trim().email().max(254).optional(),
});

/** Requests a rate-limited phone verification challenge (mock log or Resend email). */
export async function POST(request: Request) {
  try {
    const { phoneE164, email } = requestSchema.parse(await request.json());
    return jsonOk({ ok: true, ...(await requestOtp(phoneE164, email)) });
  } catch (error) {
    return jsonError(error);
  }
}
