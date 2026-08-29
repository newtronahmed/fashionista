import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { normalizePhone } from "@/lib/phone/e164";

describe("normalizePhone", () => {
  it("normalizes a Ghana number to E.164", () => {
    expect(normalizePhone("020 123 4567")).toBe("+233201234567");
    expect(normalizePhone("+233501234567")).toBe("+233501234567");
  });

  it("normalizes an international number", () => {
    expect(normalizePhone("+44 20 7946 0958")).toBe("+442079460958");
  });

  it("throws a client-error ApiError for invalid numbers (not a 500)", () => {
    try {
      normalizePhone("12345");
      expect.unreachable("should have thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      const apiError = error as ApiError;
      expect(apiError.status).toBe(400);
      expect(apiError.code).toBe("INVALID_PHONE");
    }
  });
});
