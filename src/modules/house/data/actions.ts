"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/platform/auth/require-user";
import { createSupabaseServerClient } from "@/platform/supabase/server";

import { housePlanSchema, type HouseFormState } from "../lib/schema";

export async function saveHousePlan(
  _previous: HouseFormState,
  formData: FormData,
): Promise<HouseFormState> {
  const user = await requireUser();

  const parsed = housePlanSchema.safeParse({
    saved: formData.get("saved"),
    goal: formData.get("goal"),
    monthly: formData.get("monthly"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the amounts." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("house_savings")
    .upsert({ user_id: user.id, ...parsed.data, updated_at: new Date().toISOString() });

  if (error) {
    console.error("Saving house savings failed", { code: error.code });
    return { error: "Couldn't save. Please try again." };
  }

  revalidatePath("/apps/house");
  return { savedAt: Date.now() };
}
