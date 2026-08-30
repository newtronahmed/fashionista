import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db/client";
import { getServerEnv } from "@/lib/db/env";
import { recoveryCodes, userAccounts } from "@/lib/db/schema/auth";
import { normalizePhone } from "@/lib/phone/e164";
import {
  generateRecoveryCodes,
  hashRecoveryCode,
  isRecoveryLocked,
  nextFailedRecoveryAttempt,
  recoveryCodeMatches,
  recoveryLockSecondsRemaining,
} from "@/lib/domain/recovery";

function secret(): string {
  return getServerEnv().SESSION_SECRET;
}

/**
 * Generates a fresh set of one-time recovery codes, invalidating any unused
 * codes from a previous issuance. Returns the plaintext codes exactly once.
 */
export async function generateRecoveryCodesForUser(userId: string): Promise<string[]> {
  const codes = generateRecoveryCodes();
  await db.transaction(async (tx) => {
    await tx.delete(recoveryCodes).where(eq(recoveryCodes.userId, userId));
    await tx.insert(recoveryCodes).values(
      codes.map((code) => ({
        userId,
        codeHash: hashRecoveryCode(secret(), code),
      })),
    );
  });
  return codes;
}

/** Counts remaining (unused) recovery codes for the settings UI. */
export async function countRemainingRecoveryCodes(userId: string): Promise<number> {
  const rows = await db
    .select({ id: recoveryCodes.id })
    .from(recoveryCodes)
    .where(and(eq(recoveryCodes.userId, userId), isNull(recoveryCodes.usedAt)));
  return rows.length;
}

/**
 * Verifies a one-time recovery code for an existing phone account.
 * Errors are deliberately generic so the endpoint cannot be used to probe
 * which phone numbers have Fashionista accounts.
 */
export async function verifyRecoveryCode(rawPhone: string, code: string) {
  let phoneE164: string;
  try {
    phoneE164 = normalizePhone(rawPhone);
  } catch {
    throw new ApiError(401, "INVALID_RECOVERY_CODE", "The recovery code is invalid.");
  }

  const user = await db.query.userAccounts.findFirst({
    where: eq(userAccounts.phoneE164, phoneE164),
  });
  if (!user) {
    // Burn a comparison so missing-account and wrong-code behave alike.
    recoveryCodeMatches(secret(), code, hashRecoveryCode(secret(), "000000000000"));
    throw new ApiError(401, "INVALID_RECOVERY_CODE", "The recovery code is invalid.");
  }

  const now = new Date();
  const lockedUntil = user.recoveryLockedUntil;
  if (isRecoveryLocked(lockedUntil, now)) {
    throw new ApiError(
      429,
      "RECOVERY_LOCKED",
      `Too many attempts. Try again in ${recoveryLockSecondsRemaining(lockedUntil as Date, now)} seconds.`,
    );
  }

  const candidates = await db
    .select({ id: recoveryCodes.id, codeHash: recoveryCodes.codeHash })
    .from(recoveryCodes)
    .where(and(eq(recoveryCodes.userId, user.id), isNull(recoveryCodes.usedAt)));

  const match = candidates.find((row) => recoveryCodeMatches(secret(), code, row.codeHash));

  if (!match) {
    const next = nextFailedRecoveryAttempt(user.recoveryFailedAttempts, now);
    await db
      .update(userAccounts)
      .set({
        recoveryFailedAttempts: next.failedAttempts,
        recoveryLockedUntil: next.lockedUntil,
        updatedAt: new Date(),
      })
      .where(eq(userAccounts.id, user.id));
    if (next.lockedUntil) {
      throw new ApiError(
        429,
        "RECOVERY_LOCKED",
        `Too many attempts. Try again in ${recoveryLockSecondsRemaining(next.lockedUntil, now)} seconds.`,
      );
    }
    throw new ApiError(401, "INVALID_RECOVERY_CODE", "The recovery code is invalid.");
  }

  await db.transaction(async (tx) => {
    await tx
      .update(recoveryCodes)
      .set({ usedAt: new Date() })
      .where(eq(recoveryCodes.id, match.id));
    await tx
      .update(userAccounts)
      .set({
        recoveryFailedAttempts: 0,
        recoveryLockedUntil: null,
        updatedAt: new Date(),
      })
      .where(eq(userAccounts.id, user.id));
  });

  return user;
}
