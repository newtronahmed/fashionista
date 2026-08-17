import { z } from "zod";
import { ApiError } from "@/lib/api/errors";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { advanceStage } from "@/lib/domain/advance-stage";
import { getOrder } from "@/lib/db/queries/orders";
import { emitStageAdvanced } from "@/lib/notifications/emitters";
import { db } from "@/lib/db/client";
import { customers } from "@/lib/db/schema/crm";
import { eq } from "drizzle-orm";

type RouteContext = { params: Promise<{ id: string }> };

/** Advances one order stage using the mandatory idempotency key. */
export async function POST(request: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    const idempotencyKey = request.headers.get("idempotency-key");
    if (!idempotencyKey || !z.string().uuid().safeParse(idempotencyKey).success) {
      throw new ApiError(400, "IDEMPOTENCY_KEY_REQUIRED", "Provide a valid request key.");
    }
    const id = (await params).id;
    const result = await advanceStage(user.id, id, idempotencyKey);
    const order = await getOrder(user.id, id);
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, order.customerId),
    });
    await emitStageAdvanced({
      designerUserId: user.id,
      customerUserId: customer?.linkedUserId,
      orderId: order.id,
      description: order.description,
      toStage: result.toStage,
      replayed: result.replayed,
    });
    return jsonOk({ order, fromStage: result.fromStage, toStage: result.toStage });
  } catch (error) {
    return jsonError(error);
  }
}
