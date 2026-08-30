import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { normalizeOtpEmail } from "@/lib/auth/otp-email";

describe("normalizeOtpEmail", () => {
  it("returns undefined when email is optional and omitted", () => {
    expect(normalizeOtpEmail(undefined, false)).toBeUndefined();
    expect(normalizeOtpEmail("  ", false)).toBeUndefined();
  });

  it("requires email when Resend delivery is active", () => {
    expect(() => normalizeOtpEmail(undefined, true)).toThrow(ApiError);
    try {
      normalizeOtpEmail("", true);
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).code).toBe("EMAIL_REQUIRED");
    }
  });

  it("rejects invalid emails", () => {
    expect(() => normalizeOtpEmail("not-an-email", false)).toThrow(ApiError);
    try {
      normalizeOtpEmail("not-an-email", true);
    } catch (error) {
      expect((error as ApiError).code).toBe("INVALID_EMAIL");
    }
  });

  it("normalizes valid emails to lowercase", () => {
    expect(normalizeOtpEmail("Ama@Example.COM", true)).toBe("ama@example.com");
  });
});

describe("getOtpProvider", () => {
  const baseEnv = {
    DATABASE_URL: "postgres://postgres:postgres@localhost:5432/fashionista",
    SESSION_SECRET: "replace-with-at-least-32-random-characters",
    NODE_ENV: "development",
  };

  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("selects MockOtpProvider when OTP_PROVIDER=mock", async () => {
    vi.stubEnv("DATABASE_URL", baseEnv.DATABASE_URL);
    vi.stubEnv("SESSION_SECRET", baseEnv.SESSION_SECRET);
    vi.stubEnv("NODE_ENV", baseEnv.NODE_ENV);
    vi.stubEnv("OTP_PROVIDER", "mock");
    const { getOtpProvider } = await import("@/lib/auth/otp-factory");
    const { MockOtpProvider: Mock } = await import("@/lib/auth/otp-mock");
    expect(getOtpProvider()).toBeInstanceOf(Mock);
  });

  it("selects ResendOtpProvider when OTP_PROVIDER=resend", async () => {
    vi.stubEnv("DATABASE_URL", baseEnv.DATABASE_URL);
    vi.stubEnv("SESSION_SECRET", baseEnv.SESSION_SECRET);
    vi.stubEnv("NODE_ENV", baseEnv.NODE_ENV);
    vi.stubEnv("OTP_PROVIDER", "resend");
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    vi.stubEnv("RESEND_FROM_EMAIL", "Fashionista <otp@example.com>");
    const { getOtpProvider } = await import("@/lib/auth/otp-factory");
    const { ResendOtpProvider: Resend } = await import("@/lib/auth/otp-resend");
    expect(getOtpProvider()).toBeInstanceOf(Resend);
  });
});

describe("getServerEnv OTP guards", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("rejects mock provider in production", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5432/fashionista");
    vi.stubEnv("SESSION_SECRET", "replace-with-at-least-32-random-characters");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("OTP_PROVIDER", "mock");
    const { getServerEnv } = await import("@/lib/db/env");
    expect(() => getServerEnv()).toThrow(/OTP_PROVIDER|Invalid server configuration/);
  });

  it("requires Resend credentials when provider is resend", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5432/fashionista");
    vi.stubEnv("SESSION_SECRET", "replace-with-at-least-32-random-characters");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("OTP_PROVIDER", "resend");
    const { getServerEnv } = await import("@/lib/db/env");
    expect(() => getServerEnv()).toThrow(/RESEND|Invalid server configuration/);
  });
});
