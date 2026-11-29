"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/platform/auth/require-user";
import { createSupabaseServerClient } from "@/platform/supabase/server";

import { savedAmountSchema, type HouseFormState } from "../lib/schema";

export async function saveHouseSavings(
  _previous: HouseFormState,
  formData: FormData,
): Promise<HouseFormState> {
  const user = await requireUser();

  const parsed = savedAmountSchema.safeParse({ saved: formData.get("saved") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the amount." };
  }

  const supabase = await createSupabaseServerClient();
  // Only the balance is sent, so an existing goal and monthly amount are kept; a first
  // save gets the column defaults.
  const { error } = await supabase
    .from("house_savings")
    .upsert({ user_id: user.id, saved: parsed.data.saved, updated_at: new Date().toISOString() });

  if (error) {
    console.error("Saving house savings failed", { code: error.code });
    return { error: "Couldn't save. Please try again." };
  }

  revalidatePath("/apps/house");
  return { savedAt: Date.now() };
}
