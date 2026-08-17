import { requireRole } from "@/lib/auth/guards";
import { listCustomers } from "@/lib/db/queries/customers";
import { jsonError } from "@/lib/api/json";

/** Downloads designer-owned customers as CSV. */
export async function GET() {
  try {
    const user = await requireRole("designer");
    const items = await listCustomers(user.id);
    const header = "id,fullName,phoneE164,email,tags";
    const rows = items.map((item) =>
      [
        item.id,
        csv(item.fullName),
        csv(item.phoneE164),
        csv(item.email ?? ""),
        csv(item.tags.join("|")),
      ].join(","),
    );
    return new Response([header, ...rows].join("\n"), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="customers.csv"',
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

function csv(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}
