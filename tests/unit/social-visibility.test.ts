import { describe, expect, it } from "vitest";
import {
  canViewProfile,
  excludeFromSuggestedFeed,
} from "@/lib/domain/social-visibility";

describe("canViewProfile", () => {
  it("always allows the owner", () => {
    expect(
      canViewProfile({ profilePublic: false, isOwner: true, isFollowing: false }),
    ).toBe(true);
  });

  it("allows followers of private profiles (consent implied)", () => {
    expect(
      canViewProfile({ profilePublic: false, isOwner: false, isFollowing: true }),
    ).toBe(true);
  });

  it("blocks strangers from private profiles", () => {
    expect(
      canViewProfile({ profilePublic: false, isOwner: false, isFollowing: false }),
    ).toBe(false);
  });

  it("allows strangers when the profile is public", () => {
    expect(
      canViewProfile({ profilePublic: true, isOwner: false, isFollowing: false }),
    ).toBe(true);
  });
});

describe("excludeFromSuggestedFeed", () => {
  it("excludes the viewer's own posts", () => {
    expect(
      excludeFromSuggestedFeed({ authorIsPrivate: false, isFollowing: false, isSelf: true }),
    ).toBe(true);
  });

  it("keeps followed authors even when private", () => {
    expect(
      excludeFromSuggestedFeed({ authorIsPrivate: true, isFollowing: true, isSelf: false }),
    ).toBe(false);
  });

  it("excludes private authors the viewer does not follow", () => {
    expect(
      excludeFromSuggestedFeed({ authorIsPrivate: true, isFollowing: false, isSelf: false }),
    ).toBe(true);
  });

  it("keeps public authors", () => {
    expect(
      excludeFromSuggestedFeed({ authorIsPrivate: false, isFollowing: false, isSelf: false }),
    ).toBe(false);
  });
});
