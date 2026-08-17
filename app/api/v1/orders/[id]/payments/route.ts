import { z } from "zod";
import { ApiError } from "@/lib/api/errors";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { createPayment, listPayments } from "@/lib/db/queries/payments";
import { formatMoney } from "@/lib/domain/format-money";
import { emitPaymentRecorded } from "@/lib/notifications/emitters";

const paymentSchema = z.object({
  amountMinor: z.number().int().positive(),
  method: z.enum(["cash", "mobile_money", "other"]),
  paidAt: z.string().datetime(),
  notes: z.string().trim().max(1000).nullable().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

/** Lists scoped payment history for an order. */
export async function GET(_: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    return jsonOk({ items: await listPayments(user.id, (await params).id) });
  } catch (error) {
    return jsonError(error);
  }
}

/** Records a validated, replay-safe order payment. */
export async function POST(request: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    const idempotencyKey = request.headers.get("idempotency-key");
    if (!idempotencyKey || !z.string().uuid().safeParse(idempotencyKey).success) {
      throw new ApiError(400, "IDEMPOTENCY_KEY_REQUIRED", "Provide a valid request key.");
    }
    const orderId = (await params).id;
    const parsed = paymentSchema.parse(await request.json());
    const result = await createPayment(user.id, orderId, idempotencyKey, {
      ...parsed,
      paidAt: new Date(parsed.paidAt),
    });
    await emitPaymentRecorded({
      designerUserId: user.id,
      orderId,
      amountLabel: formatMoney(parsed.amountMinor),
      replayed: result.replayed,
    });
    return jsonOk(result, result.replayed ? 200 : 201);
  } catch (error) {
    return jsonError(error);
  }
}
