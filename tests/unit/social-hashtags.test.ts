import { describe, expect, it } from "vitest";
import { extractHashtags } from "@/lib/domain/hashtags";

describe("extractHashtags", () => {
  it("parses unique lowercase tags from captions", () => {
    expect(extractHashtags("Love #Fashion and #fashion #StolenDesigns")).toEqual([
      "fashion",
      "stolendesigns",
    ]);
  });

  it("returns empty array when no hashtags", () => {
    expect(extractHashtags("Plain caption")).toEqual([]);
  });
});
