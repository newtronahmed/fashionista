import { describe, expect, it } from "vitest";
import { isRemindedToday } from "@/lib/domain/reminder-window";

describe("isRemindedToday (reminder dedupe window)", () => {
  // Local-time dates avoid CI timezone flakiness.
  const now = new Date(2026, 7, 17, 12, 0, 0); // 17 Aug 2026, noon local

  it("returns true when a reminder exists earlier today", () => {
    expect(isRemindedToday([new Date(2026, 7, 17, 8, 30, 0)], now)).toBe(true);
  });

  it("returns false for a reminder from a previous day", () => {
    expect(isRemindedToday([new Date(2026, 7, 16, 23, 59, 59)], now)).toBe(false);
  });

  it("returns false when there are no reminders", () => {
    expect(isRemindedToday([], now)).toBe(false);
  });

  it("returns true when any of several reminders is today", () => {
    expect(
      isRemindedToday(
        [new Date(2026, 7, 15, 9, 0, 0), new Date(2026, 7, 17, 9, 0, 0)],
        now,
      ),
    ).toBe(true);
  });
});
