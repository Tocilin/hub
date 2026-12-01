import { ArrowDownLeft, ArrowUpRight, type LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { MonthlySummary } from "../data/monthly-summary";
import { formatMoney, formatMonth } from "../lib/format";

import { LocalDateTime } from "./local-date-time";

function AmountCard({
  label,
  amount,
  currency,
  icon: Icon,
}: {
  label: string;
  amount: number;
  currency: string;
  icon: LucideIcon;
}) {
  return (
    <Card className="shadow-raised">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Icon aria-hidden="true" className="size-4" />
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xl font-semibold tracking-tight tabular-nums min-[400px]:text-2xl">
          {formatMoney(amount, currency)}
        </p>
      </CardContent>
    </Card>
  );
}

/** Income and spending for one month. */
export function SummaryCards({ summary }: { summary: MonthlySummary }) {
  return (
    <section aria-labelledby="finance-month" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="finance-month" className="text-lg font-semibold tracking-tight">
          {formatMonth(summary.month)}
        </h2>
        <p className="text-sm text-muted-foreground">
          Synced from Monarch <LocalDateTime value={summary.syncedAt} />
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <AmountCard
          label="Earned"
          amount={summary.income}
          currency={summary.currency}
          icon={ArrowDownLeft}
        />
        <AmountCard
          label="Spent"
          amount={summary.expenses}
          currency={summary.currency}
          icon={ArrowUpRight}
        />
      </div>
    </section>
  );
}
