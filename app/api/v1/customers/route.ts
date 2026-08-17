import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { createCustomer, listCustomers } from "@/lib/db/queries/customers";
import { normalizePhone } from "@/lib/phone/e164";

const customerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phoneE164: z.string().min(7).max(32),
  email: z.string().email().nullable().optional(),
  address: z.string().trim().max(300).nullable().optional(),
  gender: z.string().trim().max(50).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
});

/** Lists the current designer's CRM customers. */
export async function GET(request: Request) {
  try {
    const user = await requireRole("designer");
    const url = new URL(request.url);
    const items = await listCustomers(
      user.id,
      url.searchParams.get("query") ?? "",
      url.searchParams.get("tag") ?? "",
    );
    return jsonOk({ items });
  } catch (error) {
    return jsonError(error);
  }
}

/** Creates a validated designer-owned CRM customer. */
export async function POST(request: Request) {
  try {
    const user = await requireRole("designer");
    const input = customerSchema.parse(await request.json());
    const customer = await createCustomer(user.id, {
      ...input,
      phoneE164: normalizePhone(input.phoneE164),
    });
    return jsonOk({ customer }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
