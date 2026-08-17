import { and, eq } from "drizzle-orm";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { getCustomer } from "@/lib/db/queries/customers";
import { db } from "@/lib/db/client";
import { profiles, userAccounts } from "@/lib/db/schema/auth";

type RouteContext = { params: Promise<{ id: string }> };

/** Checks for one customer account matching the designer's CRM phone. */
export async function POST(_: Request, { params }: RouteContext) {
  try {
    const designer = await requireRole("designer");
    const customer = await getCustomer(designer.id, (await params).id);
    const [match] = await db
      .select({ userId: userAccounts.id, displayName: profiles.displayName })
      .from(userAccounts)
      .leftJoin(profiles, eq(profiles.userId, userAccounts.id))
      .where(
        and(
          eq(userAccounts.phoneE164, customer.phoneE164),
          eq(userAccounts.role, "customer"),
        ),
      )
      .limit(1);
    return jsonOk(match ? { found: true, ...match } : { found: false });
  } catch (error) {
    return jsonError(error);
  }
}
