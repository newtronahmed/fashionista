import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { getFeed } from "@/lib/db/queries/social";

/** Returns following or suggested social feed items. */
export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const params = new URL(request.url).searchParams;
    const mode = z.enum(["following", "suggested"]).parse(params.get("mode") ?? "following");
    const limit = z.coerce.number().int().min(1).max(50).parse(params.get("limit") ?? "30");
    const offset = z.coerce.number().int().min(0).parse(params.get("offset") ?? "0");
    return jsonOk({ items: await getFeed(user.id, mode, limit, offset) });
  } catch (error) {
    return jsonError(error);
  }
}
