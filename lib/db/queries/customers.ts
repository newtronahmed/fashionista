import "server-only";
import { and, desc, eq, ilike, isNull, or, sql } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import { customers } from "@/lib/db/schema/crm";

export type CustomerInput = {
  fullName: string;
  phoneE164: string;
  email?: string | null;
  address?: string | null;
  gender?: string | null;
  notes?: string | null;
  tags?: string[];
};

/** Lists active customers scoped to one designer with optional search and tag filters. */
export async function listCustomers(
  designerUserId: string,
  query = "",
  tag = "",
  options: { limit?: number; offset?: number; all?: boolean } = {},
) {
  const search = query.trim();
  const limit = options.limit ?? 50;
  const offset = options.offset ?? 0;
  const rows = db
    .select()
    .from(customers)
    .where(
      and(
        eq(customers.designerUserId, designerUserId),
        isNull(customers.deletedAt),
        search
          ? or(
              ilike(customers.fullName, `%${search}%`),
              ilike(customers.phoneE164, `%${search}%`),
            )
          : undefined,
        tag ? sql`${tag} = ANY(${customers.tags})` : undefined,
      ),
    )
    .orderBy(desc(customers.updatedAt));
  // Exports want every matching row; list views paginate.
  return options.all ? rows : rows.limit(limit).offset(offset);
}

/** Returns one active designer-owned customer or throws a safe 404. */
export async function getCustomer(designerUserId: string, id: string) {
  const customer = await db.query.customers.findFirst({
    where: and(
      eq(customers.id, id),
      eq(customers.designerUserId, designerUserId),
      isNull(customers.deletedAt),
    ),
  });
  if (!customer) throw new ApiError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
  return customer;
}

/** Creates one designer-owned customer record. */
export async function createCustomer(designerUserId: string, input: CustomerInput) {
  const [created] = await db
    .insert(customers)
    .values({ designerUserId, ...input, tags: input.tags ?? [] })
    .returning();
  return created;
}

/** Updates only a customer owned by the current designer. */
export async function updateCustomer(
  designerUserId: string,
  id: string,
  input: Partial<CustomerInput>,
) {
  const [updated] = await db
    .update(customers)
    .set({ ...input, updatedAt: new Date() })
    .where(
      and(
        eq(customers.id, id),
        eq(customers.designerUserId, designerUserId),
        isNull(customers.deletedAt),
      ),
    )
    .returning();
  if (!updated) throw new ApiError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
  return updated;
}

/** Soft-deletes a customer while retaining historical order references. */
export async function deleteCustomer(designerUserId: string, id: string) {
  const [deleted] = await db
    .update(customers)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(customers.id, id),
        eq(customers.designerUserId, designerUserId),
        isNull(customers.deletedAt),
      ),
    )
    .returning({ id: customers.id });
  if (!deleted) throw new ApiError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
}
