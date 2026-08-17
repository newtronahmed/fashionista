import { z } from "zod";

const optionalNonEmpty = z
  .string()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  });

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  OTP_PROVIDER: z.enum(["mock"]).default("mock"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  VAPID_PUBLIC_KEY: optionalNonEmpty,
  VAPID_PRIVATE_KEY: optionalNonEmpty,
  VAPID_SUBJECT: z.string().default("mailto:ops@stitchdesk.local"),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  /** Optional for AWS (SDK derives host from region). Required for MinIO/R2/Spaces. */
  S3_ENDPOINT: optionalNonEmpty,
  S3_REGION: optionalNonEmpty,
  S3_BUCKET: optionalNonEmpty,
  S3_ACCESS_KEY_ID: optionalNonEmpty,
  S3_SECRET_ACCESS_KEY: optionalNonEmpty,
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
        .map((issue) => issue.path.join("."))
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
