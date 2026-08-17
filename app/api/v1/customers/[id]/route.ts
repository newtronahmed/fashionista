import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import {
  deleteCustomer,
  getCustomer,
  updateCustomer,
} from "@/lib/db/queries/customers";
import { getCustomerTotals } from "@/lib/db/queries/customer-totals";
import { normalizePhone } from "@/lib/phone/e164";

const updateSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    phoneE164: z.string().min(7).max(32),
    email: z.string().email().nullable(),
    address: z.string().trim().max(300).nullable(),
    gender: z.string().trim().max(50).nullable(),
    notes: z.string().trim().max(2000).nullable(),
    tags: z.array(z.string().trim().min(1).max(40)).max(20),
  })
  .partial();

type RouteContext = { params: Promise<{ id: string }> };

/** Returns a scoped customer with current financial totals. */
export async function GET(_: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    const { id } = await params;
    const [customer, totals] = await Promise.all([
      getCustomer(user.id, id),
      getCustomerTotals(user.id, id),
    ]);
    return jsonOk({ customer, totals });
  } catch (error) {
    return jsonError(error);
  }
}

/** Updates a scoped CRM customer. */
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    const { id } = await params;
    const input = updateSchema.parse(await request.json());
    const customer = await updateCustomer(user.id, id, {
      ...input,
      phoneE164: input.phoneE164 ? normalizePhone(input.phoneE164) : undefined,
    });
    return jsonOk({ customer });
  } catch (error) {
    return jsonError(error);
  }
}

/** Soft-deletes a scoped CRM customer. */
export async function DELETE(_: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    const { id } = await params;
    await deleteCustomer(user.id, id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return jsonError(error);
  }
}
