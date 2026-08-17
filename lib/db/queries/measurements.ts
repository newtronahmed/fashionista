import "server-only";
import { and, desc, eq, isNull } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import { customerAccountLinks, customers } from "@/lib/db/schema/crm";
import { measurementSets, measurementShares } from "@/lib/db/schema/measurements";
import {
  assertCanMutateLocalSet,
  assertCanReadMeasurementSet,
} from "@/lib/domain/measurement-authz";

export type MeasurementInput = {
  label: string;
  unit: "cm" | "in";
  standardFields: Record<string, number>;
  customFields?: Array<{ name: string; value: number }>;
  notes?: string | null;
};

/** Lists CRM-local measurement sets for one designer-owned customer. */
export async function listCustomerMeasurements(designerUserId: string, customerId: string) {
  await ensureOwnedCustomer(designerUserId, customerId);
  return db
    .select()
    .from(measurementSets)
    .where(
      and(
        eq(measurementSets.customerId, customerId),
        eq(measurementSets.designerUserId, designerUserId),
        eq(measurementSets.ownerType, "crm_local"),
      ),
    )
    .orderBy(desc(measurementSets.updatedAt));
}

/** Creates a designer-owned CRM-local measurement set. */
export async function createLocalMeasurement(
  designerUserId: string,
  customerId: string,
  input: MeasurementInput,
) {
  await ensureOwnedCustomer(designerUserId, customerId);
  const [created] = await db
    .insert(measurementSets)
    .values({
      ownerType: "crm_local",
      customerId,
      designerUserId,
      label: input.label,
      unit: input.unit,
      standardFields: input.standardFields,
      customFields: input.customFields ?? [],
      notes: input.notes ?? null,
    })
    .returning();
  return created;
}

/** Returns one measurement set after enforcing ownership/share authz. */
export async function getMeasurement(
  subject: { id: string; role: "designer" | "customer" | null },
  id: string,
) {
  const set = await db.query.measurementSets.findFirst({
    where: eq(measurementSets.id, id),
  });
  if (!set) throw new ApiError(404, "MEASUREMENT_NOT_FOUND", "Measurement set not found.");
  const approvedShareForDesigner =
    subject.role === "designer"
      ? Boolean(
          await db.query.measurementShares.findFirst({
            where: and(
              eq(measurementShares.measurementSetId, id),
              eq(measurementShares.designerUserId, subject.id),
              eq(measurementShares.status, "approved"),
            ),
          }),
        )
      : false;
  assertCanReadMeasurementSet(
    { userId: subject.id, role: subject.role },
    {
      ownerType: set.ownerType,
      designerUserId: set.designerUserId,
      ownerUserId: set.ownerUserId,
      approvedShareForDesigner,
    },
  );
  return set;
}

/** Creates or reopens a share request for a customer-owned or linked set. */
export async function requestMeasurementShare(
  designerUserId: string,
  customerId: string,
  measurementSetId: string,
) {
  const customer = await ensureOwnedCustomer(designerUserId, customerId);
  if (!customer.linkedUserId) {
    throw new ApiError(409, "ACCOUNT_NOT_LINKED", "Link the customer account before requesting.");
  }
  const set = await db.query.measurementSets.findFirst({
    where: eq(measurementSets.id, measurementSetId),
  });
  if (!set) throw new ApiError(404, "MEASUREMENT_NOT_FOUND", "Measurement set not found.");
  if (set.ownerType === "crm_local") {
    assertCanMutateLocalSet(
      { userId: designerUserId, role: "designer" },
      {
        ownerType: set.ownerType,
        designerUserId: set.designerUserId,
        ownerUserId: set.ownerUserId,
      },
    );
  } else if (set.ownerUserId !== customer.linkedUserId) {
    throw new ApiError(403, "MEASUREMENT_FORBIDDEN", "That set does not belong to this customer.");
  }
  const [share] = await db
    .insert(measurementShares)
    .values({
      measurementSetId,
      designerUserId,
      customerUserId: customer.linkedUserId,
      customerId,
      status: "requested",
    })
    .returning();
  return share;
}

/** Customer responds to a pending share request. */
export async function respondToShare(
  customerUserId: string,
  shareId: string,
  decision: "approved" | "declined",
) {
  const share = await db.query.measurementShares.findFirst({
    where: and(
      eq(measurementShares.id, shareId),
      eq(measurementShares.customerUserId, customerUserId),
    ),
  });
  if (!share) throw new ApiError(404, "SHARE_NOT_FOUND", "Share request not found.");
  if (share.status !== "requested") {
    throw new ApiError(409, "SHARE_NOT_PENDING", "This share is no longer pending.");
  }
  const [updated] = await db
    .update(measurementShares)
    .set({ status: decision, updatedAt: new Date() })
    .where(eq(measurementShares.id, shareId))
    .returning();
  return updated;
}

/** Revokes an approved share. */
export async function revokeShare(customerUserId: string, shareId: string) {
  const share = await db.query.measurementShares.findFirst({
    where: and(
      eq(measurementShares.id, shareId),
      eq(measurementShares.customerUserId, customerUserId),
    ),
  });
  if (!share) throw new ApiError(404, "SHARE_NOT_FOUND", "Share request not found.");
  if (share.status !== "approved") {
    throw new ApiError(409, "SHARE_NOT_APPROVED", "Only approved shares can be revoked.");
  }
  const [updated] = await db
    .update(measurementShares)
    .set({ status: "revoked", updatedAt: new Date() })
    .where(eq(measurementShares.id, shareId))
    .returning();
  return updated;
}

/** Lists share inbox items for the signed-in customer. */
export async function listCustomerShareInbox(customerUserId: string) {
  return db
    .select({
      share: measurementShares,
      set: measurementSets,
      customerName: customers.fullName,
    })
    .from(measurementShares)
    .innerJoin(measurementSets, eq(measurementSets.id, measurementShares.measurementSetId))
    .innerJoin(customers, eq(customers.id, measurementShares.customerId))
    .where(eq(measurementShares.customerUserId, customerUserId))
    .orderBy(desc(measurementShares.createdAt));
}

/** Activates a phone-matched account link for one CRM customer. */
export async function activateAccountLink(
  designerUserId: string,
  customerId: string,
  customerUserId: string,
) {
  const customer = await ensureOwnedCustomer(designerUserId, customerId);
  const [updatedCustomer] = await db
    .update(customers)
    .set({ linkedUserId: customerUserId, updatedAt: new Date() })
    .where(eq(customers.id, customer.id))
    .returning();
  const existing = await db.query.customerAccountLinks.findFirst({
    where: eq(customerAccountLinks.customerId, customerId),
  });
  if (existing) {
    const [link] = await db
      .update(customerAccountLinks)
      .set({
        customerUserId,
        status: "active",
        updatedAt: new Date(),
      })
      .where(eq(customerAccountLinks.id, existing.id))
      .returning();
    return { customer: updatedCustomer, link };
  }
  const [link] = await db
    .insert(customerAccountLinks)
    .values({
      customerId,
      designerUserId,
      customerUserId,
      status: "active",
      matchedBy: "phone",
    })
    .returning();
  return { customer: updatedCustomer, link };
}

async function ensureOwnedCustomer(designerUserId: string, customerId: string) {
  const customer = await db.query.customers.findFirst({
    where: and(
      eq(customers.id, customerId),
      eq(customers.designerUserId, designerUserId),
      isNull(customers.deletedAt),
    ),
  });
  if (!customer) throw new ApiError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
  return customer;
}
