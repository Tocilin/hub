import { TrendingDown, TrendingUp } from "lucide-react";

import { appColorClass } from "@/components/platform/app-icon";
import { cn } from "@/lib/utils";

import { formatDay, formatWholeMoney } from "../lib/format";
import { type Portfolio, sharesOf, totalOf } from "../lib/portfolio";

/** "↘ −$4,321 (−0.7%)" since last month, red when down and green when up. */
function Trend({
  change,
  currency,
}: {
  change: { amount: number; percent: number };
  currency: string;
}) {
  const down = change.amount < 0;
  const Icon = down ? TrendingDown : TrendingUp;
  const sign = down ? "−" : "+";
  return (
    <span
      className={cn(
        "flex items-center gap-1 text-sm font-medium tabular-nums",
        down ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400",
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      <span className="sr-only">{down ? "Down" : "Up"}</span>
      {sign}
      {formatWholeMoney(Math.abs(change.amount), currency)} ({sign}
      {Math.abs(change.percent).toFixed(1)}%)
      <span className="sr-only"> since last month</span>
    </span>
  );
}

/**
 * What everything is worth: the total, one bar split by holding, and a row per holding with
 * its amount and share. The bar is a picture of the rows, so screen readers skip it.
 */
export function PortfolioCard({ portfolio }: { portfolio: Portfolio }) {
  const total = totalOf(portfolio);
  const shares = sharesOf(portfolio);

  return (
    <section aria-labelledby="finance-portfolio" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="finance-portfolio" className="text-lg font-semibold tracking-tight">
          Portfolio
        </h2>
        <p className="text-sm text-muted-foreground">
          Updated <time dateTime={portfolio.asOf}>{formatDay(portfolio.asOf)}</time>
        </p>
      </div>

      <div className="space-y-5 rounded-xl bg-card p-4 shadow-raised ring-1 ring-foreground/10">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Total</p>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-3xl font-semibold tracking-tight tabular-nums">
              {formatWholeMoney(total, portfolio.currency)}
            </span>
            {portfolio.change && <Trend change={portfolio.change} currency={portfolio.currency} />}
          </p>
        </div>

        <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
          {portfolio.holdings.map((holding) => (
            <span
              key={holding.name}
              className={cn(
                "h-full first:rounded-l-full last:rounded-r-full",
                appColorClass[holding.color],
              )}
              style={{ flexGrow: holding.amount, flexBasis: 0 }}
            />
          ))}
        </div>

        <ul className="divide-y">
          {portfolio.holdings.map((holding, index) => (
            <li key={holding.name} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span
                aria-hidden="true"
                className={cn("size-2.5 shrink-0 rounded-full", appColorClass[holding.color])}
              />
              <span className="min-w-0 flex-1 font-medium">{holding.name}</span>
              <span className="tabular-nums">
                {formatWholeMoney(holding.amount, portfolio.currency)}
              </span>
              <span className="w-10 text-right text-sm text-muted-foreground tabular-nums">
                {shares[index]}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
