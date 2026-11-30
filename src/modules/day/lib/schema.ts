import { z } from "zod";

/** A block as the editor sends it. A missing id adds a new block. */
export const blockSchema = z.object({
  id: z.uuid().optional(),
  startsAt: z
    .string({ error: "Pick a time." })
    // Browsers send "HH:MM", some with seconds.
    .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Pick a time.")
    .transform((time) => time.slice(0, 5)),
  title: z
    .string({ error: "Add a title." })
    .trim()
    .min(1, "Add a title.")
    .max(60, "Keep it under 60 characters."),
});

export type DayFormState = { error?: string; savedAt?: number };
