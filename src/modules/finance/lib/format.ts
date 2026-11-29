/** Formats an amount of money, e.g. 12829.03 → "$12,829.03". */
export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

/** "2026-11-01" → "November 2026". Parsed as UTC so the month never shifts by time zone. */
export function formatMonth(month: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}T00:00:00Z`));
}
