import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/errors";
import {
  assertCanReadMeasurementSet,
  canReadMeasurementSet,
} from "@/lib/domain/measurement-authz";

describe("measurement authz matrix", () => {
  const localSet = {
    ownerType: "crm_local" as const,
    designerUserId: "designer-1",
    ownerUserId: null,
  };
  const userOwned = {
    ownerType: "user_owned" as const,
    designerUserId: null,
    ownerUserId: "customer-1",
  };

  it("allows only the owning designer to read CRM-local sets", () => {
    expect(
      canReadMeasurementSet({ userId: "designer-1", role: "designer" }, localSet),
    ).toBe(true);
    expect(
      canReadMeasurementSet({ userId: "designer-2", role: "designer" }, localSet),
    ).toBe(false);
    expect(
      canReadMeasurementSet({ userId: "customer-1", role: "customer" }, localSet),
    ).toBe(false);
  });

  it("allows customer owners and approved designers for user-owned sets", () => {
    expect(
      canReadMeasurementSet({ userId: "customer-1", role: "customer" }, userOwned),
    ).toBe(true);
    expect(
      canReadMeasurementSet(
        { userId: "designer-1", role: "designer" },
        { ...userOwned, approvedShareForDesigner: false },
      ),
    ).toBe(false);
    expect(
      canReadMeasurementSet(
        { userId: "designer-1", role: "designer" },
        { ...userOwned, approvedShareForDesigner: true },
      ),
    ).toBe(true);
  });

  it("throws a safe 403 when unauthorized", () => {
    expect(() =>
      assertCanReadMeasurementSet({ userId: "designer-2", role: "designer" }, localSet),
    ).toThrow(ApiError);
  });
});
