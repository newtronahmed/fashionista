import { z } from "zod";
import { requireRole } from "@/lib/auth/guards";
import { jsonError, jsonOk } from "@/lib/api/json";
import {
  deleteOrder,
  getOrder,
  updateOrder,
} from "@/lib/db/queries/orders";

const updateSchema = z
  .object({
    description: z.string().trim().min(2).max(500),
    dueDate: z.string().date(),
    totalPriceMinor: z.number().int().nonnegative(),
    estimatedCostsMinor: z.number().int().nonnegative(),
    notes: z.string().trim().max(2000).nullable(),
    photoAssetIds: z.array(z.string().uuid()).max(10),
  })
  .partial();

type RouteContext = { params: Promise<{ id: string }> };

/** Returns one scoped order detail. */
export async function GET(_: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    return jsonOk({ order: await getOrder(user.id, (await params).id) });
  } catch (error) {
    return jsonError(error);
  }
}

/** Updates safe order fields while excluding arbitrary stage changes. */
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    const order = await updateOrder(
      user.id,
      (await params).id,
      updateSchema.parse(await request.json()),
    );
    return jsonOk({ order });
  } catch (error) {
    return jsonError(error);
  }
}

/** Soft-deletes one scoped order. */
export async function DELETE(_: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    await deleteOrder(user.id, (await params).id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return jsonError(error);
  }
}
