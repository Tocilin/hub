import "server-only";

import { requireUser } from "@/platform/auth/require-user";
import { createSupabaseServerClient } from "@/platform/supabase/server";

import { DEFAULT_PLAN, type HousePlan } from "../lib/plan";

export type StoredHousePlan = HousePlan & {
  /** ISO timestamp of the last save, or null before the first one. */
  updatedAt: string | null;
};

/** The user's savings plan, or the defaults before the first save. */
export async function getHousePlan(): Promise<StoredHousePlan> {
  await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("house_savings")
    .select("goal, saved, monthly, updated_at")
    .maybeSingle();

  // Shown by the route's error boundary; details stay in the server log.
  if (error) throw new Error(`Could not load house savings (${error.code})`);
  if (!data) return { ...DEFAULT_PLAN, updatedAt: null };

  return {
    goal: Number(data.goal),
    saved: Number(data.saved),
    monthly: Number(data.monthly),
    updatedAt: data.updated_at,
  };
}
