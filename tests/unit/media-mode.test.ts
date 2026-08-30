import { describe, expect, it } from "vitest";
import { isS3Configured, type ServerEnv } from "@/lib/db/env";
import { resolveMediaMode } from "@/lib/media/media-mode";

function env(partial: Partial<ServerEnv> = {}): ServerEnv {
  return {
    DATABASE_URL: "postgres://postgres:postgres@localhost:5432/fashionista",
    SESSION_SECRET: "replace-with-at-least-32-random-characters",
    OTP_PROVIDER: "mock",
    NODE_ENV: "development",
    RESEND_API_KEY: undefined,
    RESEND_FROM_EMAIL: undefined,
    NEXT_PUBLIC_OTP_DELIVERY: undefined,
    VAPID_PUBLIC_KEY: undefined,
    VAPID_PRIVATE_KEY: undefined,
    VAPID_SUBJECT: "mailto:ops@fashionista.local",
    S3_ENDPOINT: undefined,
    S3_REGION: undefined,
    S3_BUCKET: undefined,
    S3_ACCESS_KEY_ID: undefined,
    S3_SECRET_ACCESS_KEY: undefined,
    MAINTENANCE_TOKEN: undefined,
    ...partial,
  };
}

describe("resolveMediaMode", () => {
  it("uses s3 when configured in any environment", () => {
    expect(resolveMediaMode({ configured: true, nodeEnv: "production" })).toBe("s3");
    expect(resolveMediaMode({ configured: true, nodeEnv: "development" })).toBe("s3");
  });

  it("mocks when S3 is unset outside production", () => {
    expect(resolveMediaMode({ configured: false, nodeEnv: "development" })).toBe("mock");
    expect(resolveMediaMode({ configured: false, nodeEnv: "test" })).toBe("mock");
  });

  it("fails closed in production without S3", () => {
    expect(resolveMediaMode({ configured: false, nodeEnv: "production" })).toBe("fail");
  });
});

describe("isS3Configured", () => {
  it("requires region, bucket, and credentials (endpoint optional for AWS)", () => {
    expect(isS3Configured(env({}))).toBe(false);
    expect(
      isS3Configured(
        env({
          S3_REGION: "eu-north-1",
          S3_BUCKET: "fashionista",
          S3_ACCESS_KEY_ID: "AKIA...",
          S3_SECRET_ACCESS_KEY: "secret",
        }),
      ),
    ).toBe(true);
    expect(
      isS3Configured(
        env({
          S3_ENDPOINT: "http://127.0.0.1:9000",
          S3_REGION: "us-east-1",
          S3_BUCKET: "fashionista",
          S3_ACCESS_KEY_ID: "minio",
          S3_SECRET_ACCESS_KEY: "minio123",
        }),
      ),
    ).toBe(true);
    expect(
      isS3Configured(
        env({
          S3_REGION: "eu-north-1",
          S3_BUCKET: "fashionista",
          S3_ACCESS_KEY_ID: "AKIA...",
        }),
      ),
    ).toBe(false);
  });
});
