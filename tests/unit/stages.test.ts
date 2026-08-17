import { describe, expect, it } from "vitest";
import { isOverdue, nextStage, ORDER_STAGES } from "@/lib/domain/stages";

describe("order stages", () => {
  it("advances through the fixed pipeline one step at a time", () => {
    expect(ORDER_STAGES.map(nextStage)).toEqual([
      "materials_bought",
      "cutting_started",
      "sewing_in_progress",
      "fitting",
      "completed",
      "delivered",
      null,
    ]);
  });

  it("marks only past, undelivered orders overdue", () => {
    expect(isOverdue("2026-01-01", "fitting", "2026-01-02")).toBe(true);
    expect(isOverdue("2026-01-01", "delivered", "2026-01-02")).toBe(false);
  });
});
