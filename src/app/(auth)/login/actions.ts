"use server";

import { redirect } from "next/navigation";

import { isApprovedEmail } from "@/platform/auth/access";
import { getServerEnv } from "@/platform/env.server";
import { createSupabaseServerClient } from "@/platform/supabase/server";

import { credentialsSchema, type LoginState } from "./schema";

// One message for every failed sign-in, so the form never reveals which email is allowed.
const INVALID_CREDENTIALS = "Incorrect email or password.";

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail : undefined;

  const credentials = credentialsSchema.safeParse({
    email: rawEmail,
    password: formData.get("password"),
  });
  if (!credentials.success) {
    return { email, error: "Enter your email and password." };
  }

  // Only the approved identity is ever checked against Supabase.
  if (!isApprovedEmail(credentials.data.email, getServerEnv().HUB_APPROVED_EMAIL)) {
    return { email, error: INVALID_CREDENTIALS };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(credentials.data);
  if (error) {
    if (error.code !== "invalid_credentials") {
      console.error("Sign-in failed", { code: error.code, status: error.status });
    }
    return {
      email,
      error:
        error.status === 429
          ? "Too many attempts. Wait a few minutes and try again."
          : INVALID_CREDENTIALS,
    };
  }

  redirect("/");
}
