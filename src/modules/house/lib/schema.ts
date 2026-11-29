import { z } from "zod";

/** What the House screen saves: the savings balance, in dollars. Goal and monthly keep their stored values. */
export const savedAmountSchema = z.object({
  saved: z
    .preprocess(
      // An empty value is missing, not $0.
      (value) =>
        typeof value === "string"
          ? value.replace(/[$,\s]/g, "") || undefined
          : (value ?? undefined),
      z.coerce.number({ error: "Enter an amount." }).finite("Enter an amount."),
    )
    .pipe(z.number().min(0, "Can't be negative.").max(100_000_000, "That's too large."))
    .transform((value) => Math.round(value * 100) / 100),
});

export type HouseFormState = { error?: string; savedAt?: number };
