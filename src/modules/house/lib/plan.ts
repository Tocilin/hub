/** The savings plan as stored: all amounts in dollars. */
export type HousePlan = {
  goal: number;
  saved: number;
  monthly: number;
};

/** Used until the first save. */
export const DEFAULT_PLAN: HousePlan = { goal: 200_000, saved: 0, monthly: 10_000 };

/** Share of the goal already saved, clamped to 0..1. */
export function progress({ goal, saved }: HousePlan): number {
  if (goal <= 0) return 0;
  return Math.min(Math.max(saved / goal, 0), 1);
}

/**
 * When the goal is reached if `monthly` is added every month from now on.
 * Returns null when it never is (no monthly contribution), and 0 months when it already is.
 */
export function projection(
  plan: HousePlan,
  today: Date,
): { months: number; reachedBy: Date } | null {
  const remaining = plan.goal - plan.saved;
  if (remaining <= 0) return { months: 0, reachedBy: startOfMonth(today) };
  if (plan.monthly <= 0) return null;

  const months = Math.ceil(remaining / plan.monthly);
  const reachedBy = startOfMonth(today);
  reachedBy.setUTCMonth(reachedBy.getUTCMonth() + months);
  return { months, reachedBy };
}

function startOfMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

/** Whole dollars, e.g. 12000 → "$12,000". */
export function formatDollars(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** A Date at the first of a month → "June 2028" (UTC). */
export function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** "19 months", "1 month", "1 year 7 months", "2 years". */
export function formatDuration(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  if (years === 0) return part(rest, "month");
  if (rest === 0) return part(years, "year");
  return `${part(years, "year")} ${part(rest, "month")}`;
}
