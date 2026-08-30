import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import { activateAccountLink } from "@/lib/db/queries/measurements";

const schema = z.object({ customerUserId: z.string().uuid() });
type RouteContext = { params: Promise<{ id: string }> };

/** Activates a phone-matched Fashionista account link. */
export async function POST(request: Request, { params }: RouteContext) {
  try {
    const designer = await requireRole("designer");
    const parsed = schema.parse(await request.json());
    const result = await activateAccountLink(
      designer.id,
      (await params).id,
      parsed.customerUserId,
    );
    return jsonOk(result, 201);
  } catch (error) {
    return jsonError(error);
  }
}
