import type { AppColor } from "@/platform/registry";

export type Holding = {
  name: string;
  /** Whole dollars. */
  amount: number;
  color: AppColor;
};

export type Portfolio = {
  /** The day the amounts were written down, YYYY-MM-DD. */
  asOf: string;
  currency: string;
  holdings: readonly Holding[];
  /** Change of the total since last month, as written down: dollars and percent (negative = down). */
  change?: { amount: number; percent: number };
};

export function totalOf(portfolio: Portfolio): number {
  return portfolio.holdings.reduce((sum, holding) => sum + holding.amount, 0);
}

/**
 * Each holding's whole-number share of the total, adding up to exactly 100: rounded down,
 * then the leftover points go to the largest remainders.
 */
export function sharesOf(portfolio: Portfolio): number[] {
  const total = totalOf(portfolio);
  if (total <= 0) return portfolio.holdings.map(() => 0);

  const exact = portfolio.holdings.map((holding) => (holding.amount / total) * 100);
  const shares = exact.map(Math.floor);
  let left = 100 - shares.reduce((sum, share) => sum + share, 0);
  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder);
  for (const { index } of byRemainder) {
    if (left <= 0) break;
    shares[index]! += 1;
    left -= 1;
  }
  return shares;
}
