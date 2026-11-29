import { describe, expect, it } from "vitest";

import { formatMoney, formatMonth } from "./format";

describe("finance formatting", () => {
  it("formats money with the currency symbol and cents", () => {
    expect(formatMoney(12829.03, "USD")).toBe("$12,829.03");
    expect(formatMoney(0, "USD")).toBe("$0.00");
  });

  it("names the month without shifting it by time zone", () => {
    expect(formatMonth("2026-11-01")).toBe("November 2026");
    expect(formatMonth("2026-01-01")).toBe("January 2026");
  });
});
