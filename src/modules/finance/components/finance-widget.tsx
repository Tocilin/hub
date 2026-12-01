"use client";

import { useRef, useState } from "react";

import { appColorClass } from "@/components/platform/app-icon";
import { cn } from "@/lib/utils";

import type { MonthlySummary } from "../data/monthly-summary";
import { formatMonth, formatWholeMoney } from "../lib/format";
import { type Portfolio, sharesOf, totalOf } from "../lib/portfolio";

function MonthPage({ summary }: { summary: MonthlySummary | null | undefined }) {
  if (summary === undefined) return <p className="text-sm text-muted-foreground">Couldn’t load</p>;
  if (summary === null) return <p className="text-sm text-muted-foreground">No data yet</p>;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">{formatMonth(summary.month)}</p>
      <dl className="grid grid-cols-2 gap-3">
        <div>
          <dt className="text-xs text-muted-foreground">Earned</dt>
          <dd className="text-xl font-semibold tracking-tight tabular-nums">
            {formatWholeMoney(summary.income, summary.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Spent</dt>
          <dd className="text-xl font-semibold tracking-tight tabular-nums">
            {formatWholeMoney(summary.expenses, summary.currency)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function PortfolioPage({ portfolio }: { portfolio: Portfolio }) {
  const shares = sharesOf(portfolio);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">Portfolio</p>
      <p className="text-xl font-semibold tracking-tight tabular-nums">
        {formatWholeMoney(totalOf(portfolio), portfolio.currency)}
      </p>
      <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-full">
        {portfolio.holdings.map((holding) => (
          <span
            key={holding.name}
            className={cn("h-full", appColorClass[holding.color])}
            style={{ flexGrow: holding.amount, flexBasis: 0 }}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {portfolio.holdings.map((holding, index) => (
          <li key={holding.name} className="flex min-w-0 items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn("size-2 shrink-0 rounded-full", appColorClass[holding.color])}
            />
            <span className="truncate">{holding.name}</span>
            <span className="ml-auto tabular-nums">{shares[index]}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PAGES = 2;

/**
 * Finance on the HUB home: a small stack to swipe through, like iOS widget stacks. First
 * this month's money in and out, then the portfolio. Both pages stay in the page for
 * screen readers; the dots only show which one is in view.
 */
export function FinanceWidget({
  summary,
  portfolio,
}: {
  summary: MonthlySummary | null | undefined;
  /** Null before the first snapshot, undefined if it couldn't load: then there's one page. */
  portfolio: Portfolio | null | undefined;
}) {
  if (!portfolio) {
    return (
      <div className="mt-auto">
        <MonthPage summary={summary} />
      </div>
    );
  }
  return <Stack summary={summary} portfolio={portfolio} />;
}

function Stack({
  summary,
  portfolio,
}: {
  summary: MonthlySummary | null | undefined;
  portfolio: Portfolio;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  const onScroll = () => {
    const element = scroller.current;
    const [first, second] = element ? Array.from(element.children) : [];
    if (!element || !(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return;
    const step = second.offsetLeft - first.offsetLeft;
    if (step > 0) setPage(Math.round(element.scrollLeft / step));
  };

  return (
    <div className="mt-auto flex flex-col gap-3">
      <div
        ref={scroller}
        onScroll={onScroll}
        className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-8 overflow-x-auto overscroll-x-contain px-4 [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex w-full shrink-0 snap-center flex-col justify-end">
          <MonthPage summary={summary} />
        </div>
        <div className="w-full shrink-0 snap-center">
          <PortfolioPage portfolio={portfolio} />
        </div>
      </div>
      <div aria-hidden="true" className="flex justify-center gap-1.5">
        {Array.from({ length: PAGES }, (_, index) => (
          <span
            key={index}
            className={cn(
              "duration-fast size-1.5 rounded-full bg-muted-foreground/30 transition-colors",
              index === page && "bg-foreground",
            )}
          />
        ))}
      </div>
    </div>
  );
}
