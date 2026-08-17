import { z } from "zod";
import { requireSession } from "@/lib/auth/guards";
import { jsonError, jsonOk } from "@/lib/api/json";
import { createUploadUrl } from "@/lib/media/signed-url";

const schema = z.object({
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  purpose: z.enum(["profile", "order", "post"]),
});

/** Returns a safe upload descriptor from the configured media adapter. */
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const input = schema.parse(await request.json());
    return jsonOk(await createUploadUrl(user.id, input.contentType, input.purpose));
  } catch (error) {
    return jsonError(error);
  }
}
