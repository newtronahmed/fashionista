import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { requestMeasurementShare } from "@/lib/db/queries/measurements";
import { emitMeasurementShareEvent } from "@/lib/notifications/emitters";

const schema = z.object({
  customerId: z.string().uuid(),
  measurementSetId: z.string().uuid(),
});

/** Requests customer approval to share a measurement set. */
export async function POST(request: Request) {
  try {
    const user = await requireRole("designer");
    const parsed = schema.parse(await request.json());
    const share = await requestMeasurementShare(
      user.id,
      parsed.customerId,
      parsed.measurementSetId,
    );
    await emitMeasurementShareEvent({
      recipientUserId: share.customerUserId,
      title: "Measurement share request",
      body: "A designer asked to view your measurements.",
      shareId: share.id,
    });
    return jsonOk({ share }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
