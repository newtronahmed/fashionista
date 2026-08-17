import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { profiles, userAccounts } from "@/lib/db/schema/auth";
import { notificationPreferences } from "@/lib/db/schema/notifications";

export type SettingsPatch = {
  measurementUnit?: "cm" | "in";
  displayName?: string;
  businessName?: string | null;
  bio?: string | null;
  location?: string | null;
  currencyCode?: string;
  orderStagePush?: boolean;
  measurementPush?: boolean;
  paymentPush?: boolean;
  socialPush?: boolean;
  reminderPush?: boolean;
  profilePublic?: boolean;
};

/** Loads account, profile, and notification preference settings. */
export async function getSettings(userId: string) {
  const [account] = await db
    .select({
      id: userAccounts.id,
      role: userAccounts.role,
      measurementUnit: userAccounts.measurementUnit,
      locale: userAccounts.locale,
      displayName: profiles.displayName,
      businessName: profiles.businessName,
      bio: profiles.bio,
      location: profiles.location,
      currencyCode: profiles.currencyCode,
    })
    .from(userAccounts)
    .leftJoin(profiles, eq(profiles.userId, userAccounts.id))
    .where(eq(userAccounts.id, userId))
    .limit(1);

  let preferences = await db.query.notificationPreferences.findFirst({
    where: eq(notificationPreferences.userId, userId),
  });
  if (!preferences) {
    [preferences] = await db
      .insert(notificationPreferences)
      .values({ userId })
      .returning();
  }

  return { account, preferences };
}

/** Updates settings fields the user is allowed to change. */
export async function updateSettings(userId: string, patch: SettingsPatch) {
  if (patch.measurementUnit) {
    await db
      .update(userAccounts)
      .set({ measurementUnit: patch.measurementUnit, updatedAt: new Date() })
      .where(eq(userAccounts.id, userId));
  }

  const profilePatch = {
    displayName: patch.displayName,
    businessName: patch.businessName,
    bio: patch.bio,
    location: patch.location,
    currencyCode: patch.currencyCode,
  };
  if (Object.values(profilePatch).some((value) => value !== undefined)) {
    await db
      .update(profiles)
      .set({
        ...(patch.displayName !== undefined ? { displayName: patch.displayName } : {}),
        ...(patch.businessName !== undefined ? { businessName: patch.businessName } : {}),
        ...(patch.bio !== undefined ? { bio: patch.bio } : {}),
        ...(patch.location !== undefined ? { location: patch.location } : {}),
        ...(patch.currencyCode !== undefined ? { currencyCode: patch.currencyCode } : {}),
        updatedAt: new Date(),
      })
      .where(eq(profiles.userId, userId));
  }

  const preferencePatch = {
    orderStagePush: patch.orderStagePush,
    measurementPush: patch.measurementPush,
    paymentPush: patch.paymentPush,
    socialPush: patch.socialPush,
    reminderPush: patch.reminderPush,
    profilePublic: patch.profilePublic,
  };
  if (Object.values(preferencePatch).some((value) => value !== undefined)) {
    const existing = await db.query.notificationPreferences.findFirst({
      where: eq(notificationPreferences.userId, userId),
    });
    if (existing) {
      await db
        .update(notificationPreferences)
        .set({
          ...(patch.orderStagePush !== undefined
            ? { orderStagePush: patch.orderStagePush }
            : {}),
          ...(patch.measurementPush !== undefined
            ? { measurementPush: patch.measurementPush }
            : {}),
          ...(patch.paymentPush !== undefined ? { paymentPush: patch.paymentPush } : {}),
          ...(patch.socialPush !== undefined ? { socialPush: patch.socialPush } : {}),
          ...(patch.reminderPush !== undefined ? { reminderPush: patch.reminderPush } : {}),
          ...(patch.profilePublic !== undefined
            ? { profilePublic: patch.profilePublic }
            : {}),
          updatedAt: new Date(),
        })
        .where(eq(notificationPreferences.userId, userId));
    } else {
      await db.insert(notificationPreferences).values({ userId, ...preferencePatch });
    }
  }

  return getSettings(userId);
}

/** Returns the user's preferred measurement unit for forms. */
export async function getMeasurementUnitPreference(userId: string) {
  const account = await db.query.userAccounts.findFirst({
    where: eq(userAccounts.id, userId),
  });
  return account?.measurementUnit ?? "cm";
}
