import { describe, expect, it } from "vitest";

import { savedAmountSchema } from "./schema";

describe("savedAmountSchema", () => {
  it("accepts form strings and rounds to cents", () => {
    expect(savedAmountSchema.parse({ saved: "10000.256" })).toEqual({ saved: 10000.26 });
  });

  it("accepts dollar signs and thousands separators", () => {
    expect(savedAmountSchema.parse({ saved: "$12,500" }).saved).toBe(12500);
  });

  it("rejects a missing, negative or non-numeric amount", () => {
    for (const saved of ["", "-1", "abc", null]) {
      expect(savedAmountSchema.safeParse({ saved }).success).toBe(false);
    }
  });
});
