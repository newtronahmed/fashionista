import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { listCustomerShareInbox } from "@/lib/db/queries/measurements";

/** Lists measurement share requests for the signed-in customer. */
export async function GET() {
  try {
    const user = await requireRole("customer");
    return jsonOk({ items: await listCustomerShareInbox(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}
