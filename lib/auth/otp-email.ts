import { z } from "zod";
import { ApiError } from "@/lib/api/errors";

const emailSchema = z.string().trim().email().max(254);

/**
 * Normalizes an OTP request/verify email.
 * When requireEmail is true (Resend provider), missing values raise EMAIL_REQUIRED.
 */
export function normalizeOtpEmail(
  raw: string | undefined,
  requireEmail: boolean,
): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) {
    if (requireEmail) {
      throw new ApiError(400, "EMAIL_REQUIRED", "Enter an email address to receive your code.");
    }
    return undefined;
  }
  const parsed = emailSchema.safeParse(trimmed);
  if (!parsed.success) {
    throw new ApiError(400, "INVALID_EMAIL", "Enter a valid email address.");
  }
  return parsed.data.toLowerCase();
}
