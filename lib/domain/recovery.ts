import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

/** How many one-time recovery codes are issued per generation. */
export const RECOVERY_CODE_COUNT = 8;

/** Length of each recovery code. */
export const RECOVERY_CODE_LENGTH = 12;

/** Maximum failed recovery attempts before the account is temporarily locked. */
export const MAX_RECOVERY_ATTEMPTS = 5;

/** Lock duration after too many failed recovery attempts. */
export const RECOVERY_LOCK_MS = 15 * 60 * 1000;

/** Ambiguity-free alphabet (no 0/O/1/I) for user-typed recovery codes. */
export const RECOVERY_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Generates one-time recovery codes from a CSPRNG. */
export function generateRecoveryCodes(count = RECOVERY_CODE_COUNT): string[] {
  return Array.from({ length: count }, () =>
    Array.from(
      { length: RECOVERY_CODE_LENGTH },
      () => RECOVERY_CODE_ALPHABET[randomInt(RECOVERY_CODE_ALPHABET.length)],
    ).join(""),
  );
}

/** Hashes a recovery code with the server secret (never stored in plaintext). */
export function hashRecoveryCode(secret: string, code: string): string {
  return createHmac("sha256", secret).update(`recovery:${code}`).digest("hex");
}

/** Constant-time comparison of a candidate code against a stored hash. */
export function recoveryCodeMatches(
  secret: string,
  candidate: string,
  expectedHash: string,
): boolean {
  const expected = Buffer.from(expectedHash, "hex");
  const supplied = Buffer.from(hashRecoveryCode(secret, candidate), "hex");
  return (
    expected.length === supplied.length && timingSafeEqual(expected, supplied)
  );
}

/** Returns whether the account is currently locked out of recovery. */
export function isRecoveryLocked(lockedUntil: Date | null, now: Date): boolean {
  return lockedUntil !== null && lockedUntil.getTime() > now.getTime();
}

/** Duration in seconds until the lock lifts (for the client message). */
export function recoveryLockSecondsRemaining(lockedUntil: Date, now: Date): number {
  return Math.max(0, Math.ceil((lockedUntil.getTime() - now.getTime()) / 1000));
}

export type RecoveryLockState = {
  failedAttempts: number;
  lockedUntil: Date | null;
};

/**
 * Applies one failed attempt and returns the next persisted state.
 * After MAX_RECOVERY_ATTEMPTS consecutive failures the account locks and the
 * counter resets so the next failed attempt starts a fresh window.
 */
export function nextFailedRecoveryAttempt(
  previousFailedAttempts: number,
  now: Date,
): RecoveryLockState {
  const failedAttempts = previousFailedAttempts + 1;
  if (failedAttempts >= MAX_RECOVERY_ATTEMPTS) {
    return {
      failedAttempts: 0,
      lockedUntil: new Date(now.getTime() + RECOVERY_LOCK_MS),
    };
  }
  return { failedAttempts, lockedUntil: null };
}

/** Sanitizes a recovery code for display (grouped in fours). */
export function formatRecoveryCode(code: string): string {
  return code.match(/.{1,4}/g)?.join("-") ?? code;
}
