export type SendOtpInput = {
  phoneE164: string;
  code: string;
  expiresInMinutes: number;
};

export interface OtpProvider {
  /** Delivers a one-time code without retaining it. */
  send(input: SendOtpInput): Promise<void>;
}
