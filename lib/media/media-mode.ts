/**
 * Pure media-adapter mode selection for unit tests and createUploadUrl branching.
 * - s3: real signed URLs
 * - mock: register DB row only (local/dev without S3_*)
 * - fail: production without S3_* must not pretend uploads work
 */
export type MediaAdapterMode = "s3" | "mock" | "fail";

/** Resolves whether media uploads use S3, mock registration, or hard fail. */
export function resolveMediaMode(input: {
  configured: boolean;
  nodeEnv: string;
}): MediaAdapterMode {
  if (input.configured) return "s3";
  if (input.nodeEnv === "production") return "fail";
  return "mock";
}

/** Max upload size after client-side compression (bytes). */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Presigned PUT lifetime. */
export const UPLOAD_URL_TTL_SEC = 15 * 60;

/** Presigned GET lifetime for private object display. */
export const READ_URL_TTL_SEC = 60 * 60;
