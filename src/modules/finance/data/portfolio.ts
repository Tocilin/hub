import "server-only";

import { z } from "zod";

import { requireUser } from "@/platform/auth/require-user";
import { appColors } from "@/platform/registry/types";
import { createSupabaseServerClient } from "@/platform/supabase/server";

import type { Portfolio } from "../lib/portfolio";

const holdingsSchema = z.array(
  z.object({
    name: z.string().min(1),
    amount: z.number().nonnegative(),
    color: z.enum(appColors),
  }),
);

/**
 * The newest portfolio snapshot, or null before the first one. Amounts are written by hand
 * with scripts/portfolio-set.mjs and live only in the database, never in the code.
 */
export async function getPortfolio(): Promise<Portfolio | null> {
  await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("finance_portfolio")
    .select("as_of, currency, holdings, change_amount, change_percent")
    .order("as_of", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Shown by the route's error boundary; details stay in the server log.
  if (error) throw new Error(`Could not load the portfolio (${error.code})`);
  if (!data) return null;

  const holdings = holdingsSchema.safeParse(data.holdings);
  if (!holdings.success) throw new Error("The stored portfolio has an unexpected shape");

  return {
    asOf: data.as_of,
    currency: data.currency,
    holdings: holdings.data,
    change:
      data.change_amount === null || data.change_percent === null
        ? undefined
        : { amount: Number(data.change_amount), percent: Number(data.change_percent) },
  };
}
