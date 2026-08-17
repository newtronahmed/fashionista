import { describe, expect, it } from "vitest";
import { calculateFinancials, toMinorUnits } from "@/lib/domain/money";

describe("money", () => {
  it("converts major units without floating point storage", () => {
    expect(toMinorUnits(10.25)).toBe(1025);
  });

  it("clamps balance while retaining overpayment and profit", () => {
    expect(calculateFinancials(10_000, 2_000, [6_000, 5_000])).toEqual({
      amountPaidMinor: 11_000,
      balanceDueMinor: 0,
      profitMinor: 9_000,
      overpaid: true,
    });
  });
});
