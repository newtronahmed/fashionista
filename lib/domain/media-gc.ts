/** Pure rules for orphaned-media garbage collection. */

/** How long an unattached asset may live before it is eligible for GC. */
export const ORPHAN_GRACE_MS = 24 * 60 * 60 * 1000;

/**
 * An asset is an orphan candidate when it is not attached to an order or
 * post, not referenced by a profile photo, and older than the grace window
 * (uploads still in flight keep their row).
 */
export function isOrphanCandidate(
  input: {
    createdAt: Date;
    orderId: string | null;
    postId: string | null;
    referencedByProfile: boolean;
  },
  now: Date,
): boolean {
  if (input.orderId || input.postId || input.referencedByProfile) return false;
  return now.getTime() - input.createdAt.getTime() >= ORPHAN_GRACE_MS;
}
