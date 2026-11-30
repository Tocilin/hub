import type { MonthlySummary } from "../data/monthly-summary";
import { formatMoney, formatMonth } from "../lib/format";

/** Whole dollars, for the small widget: "$12,829". */
function short(amount: number, currency: string): string {
  return formatMoney(Math.round(amount), currency).replace(/\.00$/, "");
}

/** Finance on the HUB home: this month's money in and out. */
export function FinanceWidget({ summary }: { summary: MonthlySummary | null | undefined }) {
  if (summary === undefined) return <p className="text-sm text-muted-foreground">Couldn’t load</p>;
  if (summary === null) return <p className="text-sm text-muted-foreground">No data yet</p>;

  return (
    <div className="mt-auto flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">{formatMonth(summary.month)}</p>
      <dl className="grid grid-cols-2 gap-3">
        <div>
          <dt className="text-xs text-muted-foreground">Earned</dt>
          <dd className="text-xl font-semibold tracking-tight tabular-nums">
            {short(summary.income, summary.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Spent</dt>
          <dd className="text-xl font-semibold tracking-tight tabular-nums">
            {short(summary.expenses, summary.currency)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
