import "server-only";

import { requireUser } from "@/platform/auth/require-user";
import { createSupabaseServerClient } from "@/platform/supabase/server";

import type { DayBlock } from "../lib/schedule";

/** The user's typical day, earliest block first. */
export async function getDayBlocks(): Promise<DayBlock[]> {
  await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("day_blocks")
    .select("id, starts_at, title")
    .order("starts_at");

  // Shown by the route's error boundary; details stay in the server log.
  if (error) throw new Error(`Could not load the day (${error.code})`);

  // Postgres sends times as "HH:MM:SS".
  return data.map((row) => ({ id: row.id, startsAt: row.starts_at.slice(0, 5), title: row.title }));
}
