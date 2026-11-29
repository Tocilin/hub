import { describe, expect, it } from "vitest";

import { housePlanSchema } from "./schema";

describe("housePlanSchema", () => {
  it("accepts form strings and rounds to cents", () => {
    expect(housePlanSchema.parse({ saved: "10000.256", goal: "200000", monthly: "10000" })).toEqual(
      { saved: 10000.26, goal: 200000, monthly: 10000 },
    );
  });

  it("rejects negative amounts and a zero goal", () => {
    expect(housePlanSchema.safeParse({ saved: "-1", goal: "200000", monthly: "0" }).success).toBe(
      false,
    );
    expect(housePlanSchema.safeParse({ saved: "0", goal: "0", monthly: "0" }).success).toBe(false);
  });

  it("accepts dollar signs and thousands separators", () => {
    expect(
      housePlanSchema.parse({ saved: "$12,500", goal: "200,000", monthly: "10000" }).saved,
    ).toBe(12500);
  });

  it("treats an empty field as missing", () => {
    expect(housePlanSchema.safeParse({ saved: "", goal: "1", monthly: "1" }).success).toBe(false);
  });

  it("rejects text that isn't a number", () => {
    expect(housePlanSchema.safeParse({ saved: "abc", goal: "1", monthly: "1" }).success).toBe(
      false,
    );
  });
});
