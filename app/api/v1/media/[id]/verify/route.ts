import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { verifyUpload } from "@/lib/media/signed-url";

type RouteContext = { params: Promise<{ id: string }> };

/** Server-side check of a completed upload (size/type) before it is used. */
export async function POST(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    return jsonOk(await verifyUpload(user.id, (await params).id));
  } catch (error) {
    return jsonError(error);
  }
}
