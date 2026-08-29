/** Pure day-window helpers for the "one reminder per order per day" rule. */

/** Local start of the given day, used as the dedupe window boundary. */
export function startOfDay(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Returns whether any reminder falls inside the same local day as `now`.
 * Pure helper so the dedupe rule is testable without a database.
 */
export function isRemindedToday(reminderTimes: readonly Date[], now: Date): boolean {
  const dayStart = startOfDay(now).getTime();
  return reminderTimes.some((time) => time.getTime() >= dayStart);
}
