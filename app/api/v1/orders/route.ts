import { z } from "zod";
import { requireRole } from "@/lib/auth/guards";
import { jsonError, jsonOk } from "@/lib/api/json";
import { createOrder, listOrders } from "@/lib/db/queries/orders";

const orderSchema = z.object({
  customerId: z.string().uuid(),
  description: z.string().trim().min(2).max(500),
  dueDate: z.string().date(),
  totalPriceMinor: z.number().int().nonnegative(),
  estimatedCostsMinor: z.number().int().nonnegative().default(0),
  notes: z.string().trim().max(2000).nullable().optional(),
  photoAssetIds: z.array(z.string().uuid()).max(10).default([]),
});

/** Lists scoped designer orders using contract filters. */
export async function GET(request: Request) {
  try {
    const user = await requireRole("designer");
    const params = new URL(request.url).searchParams;
    const view = z
      .enum(["active", "completed", "overdue"])
      .optional()
      .parse(params.get("view") ?? undefined);
    const items = await listOrders(user.id, {
      view,
      customerId: params.get("customerId") ?? undefined,
      query: params.get("query") ?? undefined,
    });
    return jsonOk({ items });
  } catch (error) {
    return jsonError(error);
  }
}

/** Creates a validated order at the fixed first stage. */
export async function POST(request: Request) {
  try {
    const user = await requireRole("designer");
    const parsed = orderSchema.parse(await request.json());
    const order = await createOrder(user.id, {
      customerId: parsed.customerId,
      description: parsed.description,
      dueDate: parsed.dueDate,
      totalPriceMinor: parsed.totalPriceMinor,
      estimatedCostsMinor: parsed.estimatedCostsMinor,
      notes: parsed.notes,
      photoAssetIds: parsed.photoAssetIds,
    });
    return jsonOk({ order }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
