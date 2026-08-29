import { describe, expect, it } from "vitest";
import {
  ALLOWED_CONTENT_TYPES,
  MAX_UPLOAD_BYTES,
  uploadViolation,
} from "@/lib/media/media-mode";
import { isOrphanCandidate, ORPHAN_GRACE_MS } from "@/lib/domain/media-gc";

describe("uploadViolation", () => {
  const base = { contentType: "image/jpeg", size: 1000 } as const;

  it("passes small allowed images", () => {
    expect(uploadViolation(base)).toBeNull();
  });

  it("rejects oversized objects", () => {
    expect(uploadViolation({ ...base, size: MAX_UPLOAD_BYTES + 1 })).toBe("too_large");
    expect(uploadViolation({ ...base, size: MAX_UPLOAD_BYTES })).toBeNull(); // boundary ok
  });

  it("rejects disallowed content types", () => {
    expect(uploadViolation({ ...base, contentType: "text/html" })).toBe("bad_type");
    expect(uploadViolation({ ...base, contentType: "application/pdf" })).toBe("bad_type");
  });

  it("accepts every allowed type", () => {
    for (const type of ALLOWED_CONTENT_TYPES) {
      expect(uploadViolation({ ...base, contentType: type })).toBeNull();
    }
  });

  it("treats a null size as unknown and only checks the type", () => {
    expect(uploadViolation({ ...base, size: null })).toBeNull();
  });
});

describe("isOrphanCandidate", () => {
  const now = new Date(2026, 7, 17, 12, 0, 0);
  const oldAsset = { createdAt: new Date(now.getTime() - ORPHAN_GRACE_MS - 1000) };
  const freshAsset = { createdAt: new Date(now.getTime() - 1000) };

  it("flags unattached assets older than the grace window", () => {
    expect(
      isOrphanCandidate(
        { ...oldAsset, orderId: null, postId: null, referencedByProfile: false },
        now,
      ),
    ).toBe(true);
  });

  it("keeps fresh uploads (still in flight)", () => {
    expect(
      isOrphanCandidate(
        { ...freshAsset, orderId: null, postId: null, referencedByProfile: false },
        now,
      ),
    ).toBe(false);
  });

  it("keeps assets attached to orders or posts", () => {
    expect(
      isOrphanCandidate(
        { ...oldAsset, orderId: "order-1", postId: null, referencedByProfile: false },
        now,
      ),
    ).toBe(false);
    expect(
      isOrphanCandidate(
        { ...oldAsset, orderId: null, postId: "post-1", referencedByProfile: false },
        now,
      ),
    ).toBe(false);
  });

  it("keeps assets referenced as a profile photo", () => {
    expect(
      isOrphanCandidate(
        { ...oldAsset, orderId: null, postId: null, referencedByProfile: true },
        now,
      ),
    ).toBe(false);
  });
});
