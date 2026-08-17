import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requestOtp } from "@/lib/auth/otp-service";

const requestSchema = z.object({ phoneE164: z.string().min(7).max(32) });

/** Requests a rate-limited phone verification challenge. */
export async function POST(request: Request) {
  try {
    const { phoneE164 } = requestSchema.parse(await request.json());
    return jsonOk({ ok: true, ...(await requestOtp(phoneE164)) });
  } catch (error) {
    return jsonError(error);
  }
}
