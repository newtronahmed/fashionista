import "server-only";
import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import { getS3Config, getServerEnv, isS3Configured, type S3Config } from "@/lib/db/env";
import { mediaAssets } from "@/lib/db/schema/media";
import {
  ALLOWED_CONTENT_TYPES,
  MAX_UPLOAD_BYTES,
  READ_URL_TTL_SEC,
  resolveMediaMode,
  uploadViolation,
  UPLOAD_URL_TTL_SEC,
} from "@/lib/media/media-mode";

let cachedClient: { key: string; client: S3Client } | null = null;

function s3ClientCacheKey(config: S3Config): string {
  return `${config.endpoint ?? ""}|${config.region}|${config.bucket}|${config.accessKeyId}`;
}

/** Returns a shared S3 client for the current process when object storage is configured. */
export function getS3Client(config: S3Config = getS3Config()!): S3Client {
  const key = s3ClientCacheKey(config);
  if (cachedClient?.key === key) return cachedClient.client;

  const endpoint = config.endpoint;
  const isCustomEndpoint = Boolean(endpoint);
  const isAwsEndpoint = endpoint ? endpoint.includes("amazonaws.com") : true;

  const client = new S3Client({
    region: config.region,
    ...(endpoint ? { endpoint } : {}),
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    // Path-style for MinIO/custom; virtual-hosted for AWS (default when endpoint omitted).
    forcePathStyle: isCustomEndpoint && !isAwsEndpoint,
    // Default flexible checksums break browser PUTs (signed CRC32 the client never sends).
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  cachedClient = { key, client };
  return client;
}

/**
 * Creates a media asset row and returns a short-lived upload descriptor.
 * Uses S3-compatible signed PUT when configured; otherwise mocks in non-production.
 */
export async function createUploadUrl(
  ownerUserId: string,
  contentType: string,
  purpose: "profile" | "order" | "post",
) {
  if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
    throw new ApiError(400, "UNSUPPORTED_MEDIA", "Use a JPEG, PNG, or WebP image.");
  }

  const env = getServerEnv();
  const mode = resolveMediaMode({
    configured: isS3Configured(env),
    nodeEnv: env.NODE_ENV,
  });

  if (mode === "fail") {
    throw new ApiError(
      501,
      "MEDIA_NOT_CONFIGURED",
      "Media uploads are not configured. Set S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY (plus S3_ENDPOINT for MinIO/R2/Spaces).",
    );
  }

  const assetId = randomUUID();
  const storageKey = `${ownerUserId}/${purpose}/${assetId}`;
  await db.insert(mediaAssets).values({
    id: assetId,
    ownerUserId,
    storageKey,
    contentType,
    purpose,
  });

  if (mode === "mock") {
    return {
      assetId,
      storageKey,
      uploadUrl: null as string | null,
      contentType,
      mock: true as const,
      maxBytes: MAX_UPLOAD_BYTES,
    };
  }

  const config = getS3Config(env)!;
  const client = getS3Client(config);
  const command = new PutObjectCommand({
    Bucket: config.bucket,
    Key: storageKey,
    ContentType: contentType,
  });
  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: UPLOAD_URL_TTL_SEC,
    signableHeaders: new Set(["content-type"]),
  });

  return {
    assetId,
    storageKey,
    uploadUrl,
    contentType,
    mock: false as const,
    maxBytes: MAX_UPLOAD_BYTES,
  };
}

/**
 * Returns a short-lived GET URL for a private object, or null when S3 is not configured
 * (mock assets have no bytes in object storage).
 */
export async function createReadUrl(storageKey: string): Promise<string | null> {
  const env = getServerEnv();
  if (!isS3Configured(env)) return null;
  const config = getS3Config(env)!;
  const client = getS3Client(config);
  const command = new GetObjectCommand({
    Bucket: config.bucket,
    Key: storageKey,
  });
  return getSignedUrl(client, command, { expiresIn: READ_URL_TTL_SEC });
}

/** Attaches short-lived read URLs to media asset rows for UI rendering. */
export async function withReadUrls<T extends { storageKey: string }>(
  assets: T[],
): Promise<Array<T & { url: string | null }>> {
  return Promise.all(
    assets.map(async (asset) => ({
      ...asset,
      url: await createReadUrl(asset.storageKey),
    })),
  );
}

/**
 * Verifies a completed upload against server-side size/type rules and the
 * owner's asset row. In mock mode (no object storage) verification passes
 * trivially. Violations delete the object and its row so bad uploads cannot
 * linger in the bucket or the database.
 */
export async function verifyUpload(ownerUserId: string, assetId: string) {
  const asset = await db.query.mediaAssets.findFirst({
    where: and(eq(mediaAssets.id, assetId), eq(mediaAssets.ownerUserId, ownerUserId)),
  });
  if (!asset) throw new ApiError(404, "MEDIA_NOT_FOUND", "Media asset not found.");

  const env = getServerEnv();
  const mode = resolveMediaMode({ configured: isS3Configured(env), nodeEnv: env.NODE_ENV });
  if (mode === "mock") {
    return { ok: true, mock: true as const, size: null };
  }
  if (mode === "fail") {
    throw new ApiError(503, "MEDIA_NOT_CONFIGURED", "Media storage is not configured.");
  }

  const config = getS3Config(env)!;
  const client = getS3Client(config);
  let head;
  try {
    head = await client.send(
      new HeadObjectCommand({ Bucket: config.bucket, Key: asset.storageKey }),
    );
  } catch {
    // Object never landed (aborted upload): drop the row and report cleanly.
    await db.delete(mediaAssets).where(eq(mediaAssets.id, assetId));
    throw new ApiError(409, "MEDIA_NOT_UPLOADED", "The upload did not complete. Try again.");
  }

  const violation = uploadViolation({
    size: head.ContentLength ?? null,
    contentType: asset.contentType,
  });
  if (violation) {
    await Promise.all([
      client.send(
        new DeleteObjectCommand({ Bucket: config.bucket, Key: asset.storageKey }),
      ),
      db.delete(mediaAssets).where(eq(mediaAssets.id, assetId)),
    ]);
    const reason =
      violation === "too_large"
        ? "The uploaded image exceeds the size limit."
        : "The uploaded file is not an allowed image type.";
    throw new ApiError(400, "MEDIA_REJECTED", reason);
  }

  return { ok: true, mock: false as const, size: head.ContentLength ?? null };
}
