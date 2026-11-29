import { z } from "zod";

// An empty field is missing, not $0.
const amount = z
  .preprocess(
    (value) => (typeof value === "string" ? value.replace(/[$,\s]/g, "") || undefined : value),
    z.coerce.number({ error: "Enter an amount." }).finite("Enter an amount."),
  )
  .pipe(z.number().min(0, "Can't be negative.").max(100_000_000, "That's too large."))
  .transform((value) => Math.round(value * 100) / 100);

/** What the House form submits. */
export const housePlanSchema = z.object({
  saved: amount,
  goal: amount.refine((value) => value > 0, "The goal must be more than $0."),
  monthly: amount,
});

export type HouseFormState = { error?: string; savedAt?: number };
