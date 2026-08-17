import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { getMeasurement } from "@/lib/db/queries/measurements";

type RouteContext = { params: Promise<{ id: string }> };

/** Returns one measurement set after privacy authz checks. */
export async function GET(_: Request, { params }: RouteContext) {
  try {
    const user = await requireSession();
    const set = await getMeasurement(user, (await params).id);
    return jsonOk({ set });
  } catch (error) {
    return jsonError(error);
  }
}
