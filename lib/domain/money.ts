export type Financials = {
  amountPaidMinor: number;
  balanceDueMinor: number;
  profitMinor: number;
  overpaid: boolean;
};

/** Converts a decimal major-unit amount into safe integer minor units. */
export function toMinorUnits(amount: number): number {
  if (!Number.isFinite(amount)) throw new Error("Amount must be a finite number.");
  return Math.round(amount * 100);
}

/** Calculates immutable order financials from integer minor-unit values. */
export function calculateFinancials(
  totalPriceMinor: number,
  estimatedCostsMinor: number,
  paymentAmountsMinor: readonly number[],
): Financials {
  if ([totalPriceMinor, estimatedCostsMinor, ...paymentAmountsMinor].some((n) => n < 0)) {
    throw new Error("Money values cannot be negative.");
  }
  const amountPaidMinor = paymentAmountsMinor.reduce((sum, amount) => sum + amount, 0);
  return {
    amountPaidMinor,
    balanceDueMinor: Math.max(totalPriceMinor - amountPaidMinor, 0),
    profitMinor: amountPaidMinor - estimatedCostsMinor,
    overpaid: amountPaidMinor > totalPriceMinor,
  };
}
