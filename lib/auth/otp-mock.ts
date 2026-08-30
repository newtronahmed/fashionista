import type { OtpProvider, SendOtpInput } from "./otp-provider";

/** Development OTP adapter. Never logs codes in production builds. */
export class MockOtpProvider implements OtpProvider {
  async send({ phoneE164, code, expiresInMinutes }: SendOtpInput): Promise<void> {
    if (process.env.NODE_ENV === "production") return;
    const masked = `${phoneE164.slice(0, 4)}…${phoneE164.slice(-2)}`;
    console.info(`[Fashionista mock SMS] ${masked}: code ready (${expiresInMinutes}m)`);
    // Local developers can read the code from the OTP challenge flow UI hint only via server terminal when OTP_PROVIDER=mock.
    if (process.env.OTP_PROVIDER === "mock") {
      console.info(`[Fashionista mock SMS] use code ${code} for ${masked}`);
    }
  }
}
