import { ApiError } from "@/lib/api/errors";

export type MeasurementAccessContext = {
  userId: string;
  role: "designer" | "customer" | null;
};

export type MeasurementSetAuthz = {
  ownerType: "crm_local" | "user_owned";
  designerUserId: string | null;
  ownerUserId: string | null;
  approvedShareForDesigner?: boolean;
};

/**
 * Returns whether the subject may read a measurement set under privacy rules.
 * crm_local: owning designer only.
 * user_owned: owner always; designers only with an approved share.
 */
export function canReadMeasurementSet(
  subject: MeasurementAccessContext,
  set: MeasurementSetAuthz,
): boolean {
  if (set.ownerType === "crm_local") {
    return subject.role === "designer" && subject.userId === set.designerUserId;
  }
  if (subject.userId === set.ownerUserId) return true;
  if (subject.role === "designer" && set.approvedShareForDesigner) return true;
  return false;
}

/** Asserts read access or throws a contract-safe 403. */
export function assertCanReadMeasurementSet(
  subject: MeasurementAccessContext,
  set: MeasurementSetAuthz,
): void {
  if (!canReadMeasurementSet(subject, set)) {
    throw new ApiError(403, "MEASUREMENT_FORBIDDEN", "You cannot view these measurements.");
  }
}

/** Asserts the designer owns a CRM-local set before mutating it. */
export function assertCanMutateLocalSet(
  subject: MeasurementAccessContext,
  set: MeasurementSetAuthz,
): void {
  if (
    set.ownerType !== "crm_local" ||
    subject.role !== "designer" ||
    subject.userId !== set.designerUserId
  ) {
    throw new ApiError(403, "MEASUREMENT_FORBIDDEN", "You cannot change these measurements.");
  }
}
