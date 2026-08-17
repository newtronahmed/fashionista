import { z } from "zod";
import { and, eq, isNull } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { updateOrder } from "@/lib/db/queries/orders";
import { createPayment } from "@/lib/db/queries/payments";
import { orders } from "@/lib/db/schema/orders";
import { advanceStage } from "@/lib/domain/advance-stage";
import { nextStage } from "@/lib/domain/stages";
import { emitPaymentRecorded, emitStageAdvanced } from "@/lib/notifications/emitters";
import { formatMoney } from "@/lib/domain/format-money";

const mutationSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["stage_advance", "note_update", "payment_create"]),
  idempotencyKey: z.string().uuid(),
  payload: z.record(z.string(), z.unknown()),
});

const batchSchema = z.object({ mutations: z.array(mutationSchema).max(50) });

/** Applies queued offline mutations with idempotent stage/payment semantics. */
export async function POST(request: Request) {
  try {
    const user = await requireRole("designer");
    const { mutations } = batchSchema.parse(await request.json());
    const results = [];
    for (const mutation of mutations) {
      try {
        if (mutation.type === "stage_advance") {
          const payload = z
            .object({
              orderId: z.string().uuid(),
              expectedFromStage: z.string(),
            })
            .parse(mutation.payload);
          const order = await db.query.orders.findFirst({
            where: and(
              eq(orders.id, payload.orderId),
              eq(orders.designerUserId, user.id),
              isNull(orders.deletedAt),
            ),
          });
          if (!order) throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
          const desired = nextStage(payload.expectedFromStage as never);
          if (order.stage !== payload.expectedFromStage) {
            if (desired && order.stage === desired) {
              results.push({ id: mutation.id, status: "synced" as const, error: null });
              continue;
            }
            results.push({
              id: mutation.id,
              status: "failed" as const,
              error: "STAGE_CONFLICT",
            });
            continue;
          }
          const result = await advanceStage(user.id, payload.orderId, mutation.idempotencyKey);
          await emitStageAdvanced({
            designerUserId: user.id,
            orderId: order.id,
            description: order.description,
            toStage: result.toStage,
            replayed: result.replayed,
          });
        } else if (mutation.type === "note_update") {
          const payload = z
            .object({ orderId: z.string().uuid(), notes: z.string() })
            .parse(mutation.payload);
          await updateOrder(user.id, payload.orderId, { notes: payload.notes });
        } else {
          const payload = z
            .object({
              orderId: z.string().uuid(),
              amountMinor: z.number().int().positive(),
              method: z.enum(["cash", "mobile_money", "other"]),
              paidAt: z.string().datetime(),
              notes: z.string().nullable().optional(),
            })
            .parse(mutation.payload);
          const result = await createPayment(user.id, payload.orderId, mutation.idempotencyKey, {
            amountMinor: payload.amountMinor,
            method: payload.method,
            paidAt: new Date(payload.paidAt),
            notes: payload.notes,
          });
          await emitPaymentRecorded({
            designerUserId: user.id,
            orderId: payload.orderId,
            amountLabel: formatMoney(payload.amountMinor),
            replayed: result.replayed,
          });
        }
        results.push({ id: mutation.id, status: "synced" as const, error: null });
      } catch (error) {
        const message =
          error instanceof ApiError ? error.code : error instanceof Error ? error.message : "FAILED";
        results.push({ id: mutation.id, status: "failed" as const, error: message });
      }
    }
    return jsonOk({ results });
  } catch (error) {
    return jsonError(error);
  }
}
