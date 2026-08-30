import { z } from "zod";

const optionalNonEmpty = z
  .string()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  });

const envSchema = z
  .object({
    DATABASE_URL: z.string().url(),
    SESSION_SECRET: z.string().min(32),
    OTP_PROVIDER: z.enum(["mock", "resend"]).default("mock"),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    RESEND_API_KEY: optionalNonEmpty,
    RESEND_FROM_EMAIL: optionalNonEmpty,
    NEXT_PUBLIC_OTP_DELIVERY: z.enum(["email", "log"]).optional(),
    VAPID_PUBLIC_KEY: optionalNonEmpty,
    VAPID_PRIVATE_KEY: optionalNonEmpty,
    VAPID_SUBJECT: z.string().default("mailto:ops@fashionista.local"),
    NEXT_PUBLIC_APP_URL: z.string().url().optional(),
    /** Optional for AWS (SDK derives host from region). Required for MinIO/R2/Spaces. */
    S3_ENDPOINT: optionalNonEmpty,
    S3_REGION: optionalNonEmpty,
    S3_BUCKET: optionalNonEmpty,
    S3_ACCESS_KEY_ID: optionalNonEmpty,
    S3_SECRET_ACCESS_KEY: optionalNonEmpty,
    /** Optional shared secret for maintenance endpoints (e.g. media GC cron). */
    MAINTENANCE_TOKEN: optionalNonEmpty,
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production" && env.OTP_PROVIDER === "mock") {
      ctx.addIssue({
        code: "custom",
        path: ["OTP_PROVIDER"],
        message: "OTP_PROVIDER=mock is not allowed in production. Use resend.",
      });
    }
    if (env.OTP_PROVIDER === "resend") {
      if (!env.RESEND_API_KEY) {
        ctx.addIssue({
          code: "custom",
          path: ["RESEND_API_KEY"],
          message: "RESEND_API_KEY is required when OTP_PROVIDER=resend.",
        });
      }
      if (!env.RESEND_FROM_EMAIL) {
        ctx.addIssue({
          code: "custom",
          path: ["RESEND_FROM_EMAIL"],
          message: "RESEND_FROM_EMAIL is required when OTP_PROVIDER=resend.",
        });
      }
    }
  });

export type ServerEnv = z.infer<typeof envSchema>;

export type S3Config = {
  endpoint?: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
};

/** Validates and returns secrets required by server-only modules. */
export function getServerEnv(): ServerEnv {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(
      `Invalid server configuration: ${parsed.error.issues
        .map((issue) => issue.path.join(".") || issue.message)
        .join(", ")}`,
    );
  }
  return parsed.data;
}

/**
 * Returns true when object-storage credentials are present.
 * `S3_ENDPOINT` is optional for AWS S3 (region is enough); required for MinIO/R2/Spaces.
 */
export function isS3Configured(
  env: Pick<
    ServerEnv,
    "S3_ENDPOINT" | "S3_REGION" | "S3_BUCKET" | "S3_ACCESS_KEY_ID" | "S3_SECRET_ACCESS_KEY"
  > = getServerEnv(),
): boolean {
  return Boolean(
    env.S3_REGION && env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY,
  );
}

/** Returns typed S3 settings when configured; otherwise null. */
export function getS3Config(env: ServerEnv = getServerEnv()): S3Config | null {
  if (!isS3Configured(env)) return null;
  return {
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION!,
    bucket: env.S3_BUCKET!,
    accessKeyId: env.S3_ACCESS_KEY_ID!,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY!,
  };
}
