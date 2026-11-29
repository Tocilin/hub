import "server-only";

import { requireUser } from "@/platform/auth/require-user";
import { createSupabaseServerClient } from "@/platform/supabase/server";

export type MonthlySummary = {
  /** First day of the month, YYYY-MM-DD. */
  month: string;
  income: number;
  /** Spending as a positive amount. */
  expenses: number;
  currency: string;
  /** When the numbers were last synced from Monarch (ISO timestamp). */
  syncedAt: string;
};

/** The most recent month synced from Monarch, or null before the first sync. */
export async function getLatestMonthlySummary(): Promise<MonthlySummary | null> {
  await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("finance_monthly_summaries")
    .select("month, income, expenses, currency, synced_at")
    .order("month", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Shown by the route's error boundary; details stay in the server log.
  if (error) throw new Error(`Could not load the finance summary (${error.code})`);
  if (!data) return null;

  return {
    month: data.month,
    income: Number(data.income),
    expenses: Number(data.expenses),
    currency: data.currency,
    syncedAt: data.synced_at,
  };
}
