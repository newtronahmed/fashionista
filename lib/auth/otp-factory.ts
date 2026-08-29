import "server-only";
import { getServerEnv } from "@/lib/db/env";
import { MockOtpProvider } from "./otp-mock";
import { ResendOtpProvider } from "./otp-resend";
import type { OtpProvider } from "./otp-provider";

/** Returns the configured OTP delivery adapter (mock log or Resend email). */
export function getOtpProvider(): OtpProvider {
  const { OTP_PROVIDER } = getServerEnv();
  if (OTP_PROVIDER === "resend") return new ResendOtpProvider();
  return new MockOtpProvider();
}
