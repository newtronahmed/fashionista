export type SendOtpInput = {
  phoneE164: string;
  code: string;
  expiresInMinutes: number;
  /** Destination for email delivery (Resend). Ignored by mock. */
  email?: string;
};

export interface OtpProvider {
  /** Delivers a one-time code without retaining it. */
  send(input: SendOtpInput): Promise<void>;
}
