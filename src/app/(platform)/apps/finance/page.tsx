import type { Metadata } from "next";

import { EmptyState } from "@/components/platform/status-states";
import { PortfolioCard } from "@/modules/finance/components/portfolio-card";
import { SummaryCards } from "@/modules/finance/components/summary-cards";
import { getLatestMonthlySummary } from "@/modules/finance/data/monthly-summary";
import { getPortfolio } from "@/modules/finance/data/portfolio";

export const metadata: Metadata = { title: "Finance · HUB" };

export default async function FinancePage() {
  const [summary, portfolio] = await Promise.all([getLatestMonthlySummary(), getPortfolio()]);

  return (
    <div className="space-y-8">
      {summary ? (
        <SummaryCards summary={summary} />
      ) : (
        <EmptyState
          title="No numbers yet"
          description="Finance shows monthly totals synced from Monarch once a day. They'll appear after the first sync."
        />
      )}
      {portfolio && <PortfolioCard portfolio={portfolio} />}
    </div>
  );
}
