import { describe, expect, it } from "vitest";

import { type Portfolio, sharesOf, totalOf } from "./portfolio";

const make = (...amounts: number[]): Portfolio => ({
  asOf: "2026-12-01",
  currency: "USD",
  holdings: amounts.map((amount, index) => ({ name: `H${index}`, amount, color: "blue" })),
});

describe("portfolio", () => {
  it("adds up the holdings", () => {
    expect(totalOf(make(400_000, 250_000, 100_000, 12_345))).toBe(762_345);
  });

  it("gives whole shares that always add up to 100", () => {
    expect(sharesOf(make(400_000, 250_000, 100_000, 12_345))).toEqual([52, 33, 13, 2]);
    expect(sharesOf(make(1, 1, 1))).toEqual([34, 33, 33]);
    expect(sharesOf(make(7, 11, 13, 17)).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it("shows nothing for an empty portfolio", () => {
    expect(sharesOf(make(0, 0))).toEqual([0, 0]);
  });
});
