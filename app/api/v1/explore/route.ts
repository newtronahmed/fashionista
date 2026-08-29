import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { exploreContent } from "@/lib/db/queries/social";

const schema = z.object({
  q: z.string().optional(),
  filter: z.enum(["all", "designers", "customers", "hashtags"]).optional(),
});

/** Returns explore grid, people search, and trending hashtags. */
export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const parsed = schema.parse({
      q: searchParams.get("q") ?? undefined,
      filter: searchParams.get("filter") ?? undefined,
    });
    const data = await exploreContent(
      user.id,
      parsed.q ?? "",
      parsed.filter ?? "all",
    );
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}
