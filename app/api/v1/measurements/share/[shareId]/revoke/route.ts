import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { revokeShare } from "@/lib/db/queries/measurements";
import { emitMeasurementShareEvent } from "@/lib/notifications/emitters";

type RouteContext = { params: Promise<{ shareId: string }> };

/** Revokes an approved measurement share. */
export async function POST(_: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("customer");
    const share = await revokeShare(user.id, (await params).shareId);
    await emitMeasurementShareEvent({
      recipientUserId: share.designerUserId,
      title: "Share revoked",
      body: "A customer revoked measurement access.",
      shareId: share.id,
    });
    return jsonOk({ share });
  } catch (error) {
    return jsonError(error);
  }
}
