/** Formats integer minor units using a Ghana-first locale and currency. */
export function formatMoney(
  amountMinor: number,
  currencyCode = "GHS",
  locale = "en-GH",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
  }).format(amountMinor / 100);
}
