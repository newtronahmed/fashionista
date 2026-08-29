import "server-only";
import { and, eq, inArray, isNull, lt } from "drizzle-orm";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { db } from "@/lib/db/client";
import { getS3Config, getServerEnv, isS3Configured } from "@/lib/db/env";
import { mediaAssets } from "@/lib/db/schema/media";
import { profiles } from "@/lib/db/schema/auth";
import { getS3Client } from "@/lib/media/signed-url";
import { isOrphanCandidate, ORPHAN_GRACE_MS } from "@/lib/domain/media-gc";

export { ORPHAN_GRACE_MS, isOrphanCandidate };

export type OrphanAsset = {
  id: string;
  storageKey: string;
  createdAt: Date;
};

/** Collects orphaned assets older than the grace window. */
export async function collectOrphanAssets(now = new Date(), limit = 200): Promise<OrphanAsset[]> {
  const cutoff = new Date(now.getTime() - ORPHAN_GRACE_MS);
  const rows = await db
    .select({ asset: mediaAssets, profileUserId: profiles.userId })
    .from(mediaAssets)
    .leftJoin(profiles, eq(profiles.photoAssetId, mediaAssets.id))
    .where(
      and(
        lt(mediaAssets.createdAt, cutoff),
        isNull(mediaAssets.orderId),
        isNull(mediaAssets.postId),
      ),
    )
    .limit(limit);
  return rows
    .filter(({ asset, profileUserId }) =>
      isOrphanCandidate(
        {
          createdAt: asset.createdAt,
          orderId: asset.orderId,
          postId: asset.postId,
          referencedByProfile: profileUserId !== null,
        },
        now,
      ),
    )
    .map(({ asset }) => ({
      id: asset.id,
      storageKey: asset.storageKey,
      createdAt: asset.createdAt,
    }));
}

/** Deletes orphaned objects (when object storage is configured) and their rows. */
export async function deleteOrphanAssets(assets: OrphanAsset[]): Promise<number> {
  if (!assets.length) return 0;
  const env = getServerEnv();
  if (isS3Configured(env)) {
    const config = getS3Config(env)!;
    const client = getS3Client(config);
    await Promise.all(
      assets.map((asset) =>
        client
          .send(new DeleteObjectCommand({ Bucket: config.bucket, Key: asset.storageKey }))
          .catch(() => undefined), // Row cleanup proceeds even if the object is already gone.
      ),
    );
  }
  const ids = assets.map((asset) => asset.id);
  await db.delete(mediaAssets).where(
    ids.length === 1 ? eq(mediaAssets.id, ids[0]!) : inArray(mediaAssets.id, ids),
  );
  return assets.length;
}
