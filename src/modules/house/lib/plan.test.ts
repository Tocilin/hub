import { describe, expect, it } from "vitest";

import {
  DEFAULT_PLAN,
  formatDollars,
  formatDuration,
  formatMonthYear,
  progress,
  projection,
} from "./plan";

const today = new Date("2026-11-29T15:00:00Z");

describe("progress", () => {
  it("is the share of the goal saved", () => {
    expect(progress({ ...DEFAULT_PLAN, saved: 10_000 })).toBe(0.05);
  });

  it("is clamped between 0 and 1", () => {
    expect(progress({ ...DEFAULT_PLAN, saved: 250_000 })).toBe(1);
    expect(progress({ goal: 0, saved: 5, monthly: 0 })).toBe(0);
  });
});

describe("projection", () => {
  it("counts whole months of contributions from this month", () => {
    const result = projection({ goal: 200_000, saved: 10_000, monthly: 10_000 }, today);
    expect(result?.months).toBe(19);
    expect(formatMonthYear(result!.reachedBy)).toBe("June 2028");
  });

  it("rounds a partial month up", () => {
    expect(projection({ goal: 200_000, saved: 15_000, monthly: 10_000 }, today)?.months).toBe(19);
  });

  it("is zero months once the goal is reached", () => {
    expect(projection({ goal: 200_000, saved: 200_000, monthly: 10_000 }, today)?.months).toBe(0);
  });

  it("is null without a monthly contribution", () => {
    expect(projection({ goal: 200_000, saved: 10_000, monthly: 0 }, today)).toBeNull();
  });
});

describe("formatting", () => {
  it("formats whole dollars", () => {
    expect(formatDollars(200_000)).toBe("$200,000");
  });

  it("formats durations", () => {
    expect(formatDuration(1)).toBe("1 month");
    expect(formatDuration(7)).toBe("7 months");
    expect(formatDuration(12)).toBe("1 year");
    expect(formatDuration(19)).toBe("1 year 7 months");
    expect(formatDuration(25)).toBe("2 years 1 month");
  });
});
