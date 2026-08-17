import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { z } from "zod";
import { ApiError } from "@/lib/api/errors";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireSession } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { profiles, userAccounts } from "@/lib/db/schema/auth";

const onboardingSchema = z.object({
  role: z.enum(["designer", "customer"]),
  displayName: z.string().trim().min(2).max(100),
  businessName: z.string().trim().max(120).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  photoAssetId: z.string().uuid().nullable().optional(),
  measurementUnit: z.enum(["cm", "in"]).default("cm"),
});

/** Completes immutable role selection and creates the user's profile. */
export async function PATCH(request: Request) {
  try {
    const user = await requireSession();
    const input = onboardingSchema.parse(await request.json());
    if (user.role && user.role !== input.role) {
      throw new ApiError(409, "ROLE_IMMUTABLE", "Account role cannot be changed.");
    }
    if (input.role === "designer" && !input.businessName) {
      throw new ApiError(400, "BUSINESS_NAME_REQUIRED", "Enter your business name.");
    }

    const result = await db.transaction(async (tx) => {
      const [updatedUser] = await tx
        .update(userAccounts)
        .set({
          role: input.role,
          onboardingComplete: true,
          measurementUnit: input.measurementUnit,
          updatedAt: new Date(),
        })
        .where(eq(userAccounts.id, user.id))
        .returning();
      const [profile] = await tx
        .insert(profiles)
        .values({
          userId: user.id,
          displayName: input.displayName,
          businessName: input.businessName,
          bio: input.bio,
          location: input.location,
          photoAssetId: input.photoAssetId,
        })
        .onConflictDoUpdate({
          target: profiles.userId,
          set: {
            displayName: input.displayName,
            businessName: input.businessName,
            bio: input.bio,
            location: input.location,
            photoAssetId: input.photoAssetId,
            updatedAt: new Date(),
          },
        })
        .returning();
      return { user: updatedUser, profile };
    });
    (await cookies()).set("Sd-Onboarded", "1", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
