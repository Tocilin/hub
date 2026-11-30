"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/platform/auth/require-user";
import { createSupabaseServerClient } from "@/platform/supabase/server";

import { STARTER_DAY } from "../lib/schedule";
import { blockSchema, type DayFormState } from "../lib/schema";

const field = (formData: FormData, name: string) => formData.get(name) || undefined;

/** Adds or updates a block, or deletes it when the form's intent is "delete". */
export async function saveDayBlock(
  _previous: DayFormState,
  formData: FormData,
): Promise<DayFormState> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();

  if (formData.get("intent") === "delete") {
    const id = blockSchema.shape.id.safeParse(field(formData, "id"));
    if (!id.success || !id.data) return { error: "Couldn't delete. Please try again." };
    const { error } = await supabase.from("day_blocks").delete().eq("id", id.data);
    if (error) {
      console.error("Deleting a day block failed", { code: error.code });
      return { error: "Couldn't delete. Please try again." };
    }
    revalidatePath("/apps/day");
    return { savedAt: Date.now() };
  }

  const parsed = blockSchema.safeParse({
    id: field(formData, "id"),
    startsAt: field(formData, "startsAt"),
    title: field(formData, "title"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the block." };

  const { id, startsAt, title } = parsed.data;
  const { error } = id
    ? await supabase.from("day_blocks").update({ starts_at: startsAt, title }).eq("id", id)
    : await supabase.from("day_blocks").insert({ user_id: user.id, starts_at: startsAt, title });

  if (error) {
    console.error("Saving a day block failed", { code: error.code });
    return { error: "Couldn't save. Please try again." };
  }

  revalidatePath("/apps/day");
  return { savedAt: Date.now() };
}

/** Fills an empty day with a starter schedule to edit. */
export async function addStarterDay(): Promise<DayFormState> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();

  const { count, error: countError } = await supabase
    .from("day_blocks")
    .select("id", { count: "exact", head: true });
  if (countError) return { error: "Couldn't add the starter day. Please try again." };
  // Only into an empty day, so a double tap doesn't add it twice.
  if (count) return { savedAt: Date.now() };

  const { error } = await supabase
    .from("day_blocks")
    .insert(
      STARTER_DAY.map(({ startsAt, title }) => ({ user_id: user.id, starts_at: startsAt, title })),
    );
  if (error) {
    console.error("Adding the starter day failed", { code: error.code });
    return { error: "Couldn't add the starter day. Please try again." };
  }

  revalidatePath("/apps/day");
  return { savedAt: Date.now() };
}
