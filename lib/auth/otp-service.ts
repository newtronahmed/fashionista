import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { otpChallenges, userAccounts } from "@/lib/db/schema/auth";
import { getServerEnv } from "@/lib/db/env";
import { normalizePhone } from "@/lib/phone/e164";
import { ApiError } from "@/lib/api/errors";
import { MockOtpProvider } from "./otp-mock";

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function hashOtp(phoneE164: string, code: string): string {
  return createHmac("sha256", getServerEnv().SESSION_SECRET)
    .update(`${phoneE164}:${code}`)
    .digest("hex");
}

/** Creates and delivers a rate-limited OTP challenge. */
export async function requestOtp(rawPhone: string): Promise<{ expiresInSec: number }> {
  const phoneE164 = normalizePhone(rawPhone);
  const recent = await db.query.otpChallenges.findFirst({
    where: and(
      eq(otpChallenges.phoneE164, phoneE164),
      gt(otpChallenges.createdAt, new Date(Date.now() - 60_000)),
    ),
    orderBy: desc(otpChallenges.createdAt),
  });
  if (recent) throw new ApiError(429, "OTP_RATE_LIMITED", "Wait a minute before retrying.");

  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  await db.insert(otpChallenges).values({
    phoneE164,
    codeHash: hashOtp(phoneE164, code),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
  });
  await new MockOtpProvider().send({ phoneE164, code, expiresInMinutes: 10 });
  return { expiresInSec: OTP_TTL_MS / 1000 };
}

/** Verifies an OTP once and returns the existing or newly created user. */
export async function verifyOtp(rawPhone: string, code: string) {
  const phoneE164 = normalizePhone(rawPhone);
  const challenge = await db.query.otpChallenges.findFirst({
    where: and(
      eq(otpChallenges.phoneE164, phoneE164),
      isNull(otpChallenges.consumedAt),
      gt(otpChallenges.expiresAt, new Date()),
    ),
    orderBy: desc(otpChallenges.createdAt),
  });
  if (!challenge || challenge.attempts >= OTP_MAX_ATTEMPTS) {
    throw new ApiError(401, "INVALID_OTP", "The code is invalid or expired.");
  }

  const expected = Buffer.from(challenge.codeHash, "hex");
  const supplied = Buffer.from(hashOtp(phoneE164, code), "hex");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    await db
      .update(otpChallenges)
      .set({ attempts: challenge.attempts + 1 })
      .where(eq(otpChallenges.id, challenge.id));
    throw new ApiError(401, "INVALID_OTP", "The code is invalid or expired.");
  }

  return db.transaction(async (tx) => {
    await tx
      .update(otpChallenges)
      .set({ consumedAt: new Date() })
      .where(eq(otpChallenges.id, challenge.id));
    const existing = await tx.query.userAccounts.findFirst({
      where: eq(userAccounts.phoneE164, phoneE164),
    });
    if (existing) return existing;
    const [created] = await tx.insert(userAccounts).values({ phoneE164 }).returning();
    return created;
  });
}
