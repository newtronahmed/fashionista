import { describe, expect, it } from "vitest";
import {
  formatRecoveryCode,
  generateRecoveryCodes,
  hashRecoveryCode,
  isRecoveryLocked,
  MAX_RECOVERY_ATTEMPTS,
  nextFailedRecoveryAttempt,
  RECOVERY_CODE_COUNT,
  recoveryCodeMatches,
  recoveryLockSecondsRemaining,
} from "@/lib/domain/recovery";

const SECRET = "test-secret-that-is-long-enough-for-hmac-32+";

describe("generateRecoveryCodes", () => {
  it("issues the configured count of codes", () => {
    expect(generateRecoveryCodes()).toHaveLength(RECOVERY_CODE_COUNT);
  });

  it("produces unique, unambiguous uppercase codes", () => {
    const codes = generateRecoveryCodes();
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) {
      expect(code).toMatch(/^[A-Z2-9]{12}$/);
      expect(code).not.toMatch(/[0O1I]/);
    }
  });
});

describe("hashRecoveryCode / recoveryCodeMatches", () => {
  it("matches the exact code and rejects others", () => {
    const code = "ABCDEFGHIJKL";
    const hash = hashRecoveryCode(SECRET, code);
    expect(recoveryCodeMatches(SECRET, code, hash)).toBe(true);
    expect(recoveryCodeMatches(SECRET, "ABCDEFGHIJKM", hash)).toBe(false);
  });

  it("is salted by the secret (same code, different secret, different hash)", () => {
    const code = "ABCDEFGHIJKL";
    expect(hashRecoveryCode(SECRET, code)).not.toBe(hashRecoveryCode("other-secret", code));
  });
});

describe("lockout rules", () => {
  const now = new Date(2026, 7, 17, 12, 0, 0);

  it("does not treat a null lock as locked", () => {
    expect(isRecoveryLocked(null, now)).toBe(false);
  });

  it("is locked only while the lock is in the future", () => {
    expect(isRecoveryLocked(new Date(now.getTime() + 60_000), now)).toBe(true);
    expect(isRecoveryLocked(new Date(now.getTime() - 60_000), now)).toBe(false);
  });

  it("locks the account on the max-th consecutive failure and resets the counter", () => {
    let state = { failedAttempts: 0, lockedUntil: null as Date | null };
    for (let i = 1; i < MAX_RECOVERY_ATTEMPTS; i++) {
      state = nextFailedRecoveryAttempt(state.failedAttempts, now);
      expect(state.lockedUntil).toBeNull();
    }
    state = nextFailedRecoveryAttempt(state.failedAttempts, now);
    expect(state.failedAttempts).toBe(0);
    expect(state.lockedUntil).not.toBeNull();
  });

  it("reports remaining lock seconds", () => {
    const lockedUntil = new Date(now.getTime() + 15 * 60 * 1000);
    expect(recoveryLockSecondsRemaining(lockedUntil, now)).toBe(900);
    expect(recoveryLockSecondsRemaining(lockedUntil, new Date(lockedUntil.getTime() + 1000))).toBe(0);
  });
});

describe("formatRecoveryCode", () => {
  it("groups code characters in fours", () => {
    expect(formatRecoveryCode("ABCDEFGHIJKL")).toBe("ABCD-EFGH-IJKL");
  });
});
