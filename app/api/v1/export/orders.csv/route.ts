import { requireRole } from "@/lib/auth/guards";
import { listOrders } from "@/lib/db/queries/orders";
import { jsonError } from "@/lib/api/json";

/** Downloads designer-owned orders as CSV. */
export async function GET() {
  try {
    const user = await requireRole("designer");
    const items = await listOrders(user.id);
    const header =
      "id,customerName,description,stage,dueDate,totalPriceMinor,amountPaidMinor,balanceDueMinor";
    const rows = items.map((item) =>
      [
        item.id,
        csv(item.customerName),
        csv(item.description),
        item.stage,
        item.dueDate,
        item.totalPriceMinor,
        item.amountPaidMinor,
        item.balanceDueMinor,
      ].join(","),
    );
    return new Response([header, ...rows].join("\n"), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="orders.csv"',
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

function csv(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}
