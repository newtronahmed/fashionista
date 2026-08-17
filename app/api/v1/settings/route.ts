import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { getSettings, updateSettings } from "@/lib/db/queries/settings";

const patchSchema = z
  .object({
    measurementUnit: z.enum(["cm", "in"]),
    displayName: z.string().trim().min(1).max(120),
    businessName: z.string().trim().max(160).nullable(),
    bio: z.string().trim().max(1000).nullable(),
    location: z.string().trim().max(160).nullable(),
    currencyCode: z.string().trim().min(3).max(3),
    orderStagePush: z.boolean(),
    measurementPush: z.boolean(),
    paymentPush: z.boolean(),
    socialPush: z.boolean(),
    reminderPush: z.boolean(),
    profilePublic: z.boolean(),
  })
  .partial();

/** Returns account, profile, and notification preference settings. */
export async function GET() {
  try {
    const user = await requireSession();
    return jsonOk(await getSettings(user.id));
  } catch (error) {
    return jsonError(error);
  }
}

/** Patches settings for the signed-in user. */
export async function PATCH(request: Request) {
  try {
    const user = await requireSession();
    const settings = await updateSettings(user.id, patchSchema.parse(await request.json()));
    return jsonOk(settings);
  } catch (error) {
    return jsonError(error);
  }
}
