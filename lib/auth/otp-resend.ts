import "server-only";
import { Resend } from "resend";
import { ApiError } from "@/lib/api/errors";
import { getServerEnv } from "@/lib/db/env";
import type { OtpProvider, SendOtpInput } from "./otp-provider";

/** Delivers OTP codes by email via the Resend API. Never logs the code. */
export class ResendOtpProvider implements OtpProvider {
  /** Sends a short transactional email containing the one-time code. */
  async send({ email, code, expiresInMinutes, phoneE164 }: SendOtpInput): Promise<void> {
    if (!email) {
      throw new ApiError(400, "EMAIL_REQUIRED", "Enter an email address to receive your code.");
    }
    const env = getServerEnv();
    if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
      throw new ApiError(
        500,
        "OTP_PROVIDER_MISCONFIGURED",
        "Email delivery is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL.",
      );
    }

    const resend = new Resend(env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: email,
      subject: "Your Fashionista sign-in code",
      text: [
        `Your Fashionista code is ${code}.`,
        `It expires in ${expiresInMinutes} minutes.`,
        `Requested for phone ending …${phoneE164.slice(-4)}.`,
        "If you did not request this, you can ignore this email.",
      ].join("\n"),
    });

    if (error) {
      console.error("[otp-resend]", error.name, error.message);
      throw new ApiError(
        502,
        "OTP_DELIVERY_FAILED",
        "Could not send the email code. Try again in a moment.",
      );
    }
  }
}
