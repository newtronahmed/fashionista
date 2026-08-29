import { requireRole } from "@/lib/auth/guards";
import { listOrders } from "@/lib/db/queries/orders";
import { jsonError } from "@/lib/api/json";
import { toCsv } from "@/lib/export/csv";

/** Downloads designer-owned orders as CSV (no pagination truncation). */
export async function GET() {
  try {
    const user = await requireRole("designer");
    const items = await listOrders(user.id, { all: true });
    const body = toCsv(
      [
        "id",
        "customerName",
        "description",
        "stage",
        "dueDate",
        "totalPriceMinor",
        "amountPaidMinor",
        "balanceDueMinor",
      ],
      items.map((item) => [
        item.id,
        item.customerName,
        item.description,
        item.stage,
        item.dueDate,
        item.totalPriceMinor,
        item.amountPaidMinor,
        item.balanceDueMinor,
      ]),
    );
    return new Response(body, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="orders.csv"',
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
