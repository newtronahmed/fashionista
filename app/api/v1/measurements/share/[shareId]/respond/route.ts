import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { respondToShare } from "@/lib/db/queries/measurements";
import { emitMeasurementShareEvent } from "@/lib/notifications/emitters";

const schema = z.object({ decision: z.enum(["approved", "declined"]) });
type RouteContext = { params: Promise<{ shareId: string }> };

/** Customer approves or declines a measurement share request. */
export async function POST(request: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("customer");
    const parsed = schema.parse(await request.json());
    const share = await respondToShare(user.id, (await params).shareId, parsed.decision);
    await emitMeasurementShareEvent({
      recipientUserId: share.designerUserId,
      title: "Share response",
      body: `Measurement share was ${parsed.decision}.`,
      shareId: share.id,
    });
    return jsonOk({ share });
  } catch (error) {
    return jsonError(error);
  }
}
