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

/** Content types accepted for signed uploads. */
export const ALLOWED_CONTENT_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Pure upload-validation rule: a stored object is rejected when it exceeds
 * the size cap or its content type is not an allowed image type.
 */
export function uploadViolation(input: {
  size: number | null;
  contentType: string;
  allowedContentTypes?: ReadonlySet<string>;
  maxBytes?: number;
}): "too_large" | "bad_type" | null {
  const allowed = input.allowedContentTypes ?? ALLOWED_CONTENT_TYPES;
  const maxBytes = input.maxBytes ?? MAX_UPLOAD_BYTES;
  if (input.size !== null && input.size > maxBytes) return "too_large";
  if (!allowed.has(input.contentType)) return "bad_type";
  return null;
}

/** Presigned PUT lifetime. */
export const UPLOAD_URL_TTL_SEC = 15 * 60;

/** Presigned GET lifetime for private object display. */
export const READ_URL_TTL_SEC = 60 * 60;
