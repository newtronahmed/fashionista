import { requireRole } from "@/lib/auth/guards";
import { listCustomers } from "@/lib/db/queries/customers";
import { jsonError } from "@/lib/api/json";
import { toCsv } from "@/lib/export/csv";

/** Downloads every designer-owned customer as CSV (no pagination truncation). */
export async function GET() {
  try {
    const user = await requireRole("designer");
    const items = await listCustomers(user.id, "", "", { all: true });
    const body = toCsv(
      ["id", "fullName", "phoneE164", "email", "tags"],
      items.map((item) => [
        item.id,
        item.fullName,
        item.phoneE164,
        item.email ?? "",
        item.tags.join("|"),
      ]),
    );
    return new Response(body, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="customers.csv"',
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
