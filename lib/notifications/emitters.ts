import "server-only";
import { createNotification } from "@/lib/notifications/service";

/** Emits order stage notifications to the designer (and linked customer when known). */
export async function emitStageAdvanced(input: {
  designerUserId: string;
  customerUserId?: string | null;
  orderId: string;
  description: string;
  toStage: string;
  replayed?: boolean;
}) {
  if (input.replayed) return;
  await createNotification({
    userId: input.designerUserId,
    category: "order_stage",
    title: "Stage updated",
    body: `${input.description} is now ${input.toStage.replaceAll("_", " ")}.`,
    entityType: "order",
    entityId: input.orderId,
  });
  if (input.customerUserId) {
    await createNotification({
      userId: input.customerUserId,
      category: "order_stage",
      title: "Order progress",
      body: `Your order moved to ${input.toStage.replaceAll("_", " ")}.`,
      entityType: "order",
      entityId: input.orderId,
    });
  }
}

/** Emits payment recorded notifications. */
export async function emitPaymentRecorded(input: {
  designerUserId: string;
  orderId: string;
  amountLabel: string;
  replayed?: boolean;
}) {
  if (input.replayed) return;
  await createNotification({
    userId: input.designerUserId,
    category: "payment",
    title: "Payment recorded",
    body: `${input.amountLabel} was added to an order.`,
    entityType: "order",
    entityId: input.orderId,
  });
}

/** Emits measurement share request/response notifications. */
export async function emitMeasurementShareEvent(input: {
  recipientUserId: string;
  title: string;
  body: string;
  shareId: string;
}) {
  await createNotification({
    userId: input.recipientUserId,
    category: "measurement",
    title: input.title,
    body: input.body,
    entityType: "measurement_share",
    entityId: input.shareId,
  });
}

/** Emits social engagement notifications. */
export async function emitSocialEvent(input: {
  recipientUserId: string;
  actorUserId: string;
  actorLabel: string;
  action: string;
  postId: string;
}) {
  if (input.recipientUserId === input.actorUserId) return;
  await createNotification({
    userId: input.recipientUserId,
    category: "social",
    title: "Social activity",
    body: `${input.actorLabel} ${input.action}.`,
    entityType: "post",
    entityId: input.postId,
  });
}
