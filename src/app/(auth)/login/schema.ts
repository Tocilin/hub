import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  // Length cap only: the password itself is checked by Supabase.
  password: z.string().min(1).max(1024),
});

export type LoginState = { email?: string; error?: string };
