import type { Metadata } from "next";

import { EmptyState } from "@/components/platform/status-states";
import { SummaryCards } from "@/modules/finance/components/summary-cards";
import { getLatestMonthlySummary } from "@/modules/finance/data/monthly-summary";

export const metadata: Metadata = { title: "Finance · HUB" };

export default async function FinancePage() {
  const summary = await getLatestMonthlySummary();

  if (!summary) {
    return (
      <EmptyState
        title="No numbers yet"
        description="Finance shows monthly totals synced from Monarch once a day. They'll appear after the first sync."
      />
    );
  }

  return <SummaryCards summary={summary} />;
}
