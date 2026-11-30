import { describe, expect, it } from "vitest";

import {
  currentIndex,
  formatDuration,
  formatTime,
  minutesOf,
  minutesUntil,
  sortBlocks,
  type DayBlock,
} from "./schedule";

const block = (startsAt: string, title = startsAt): DayBlock => ({ id: startsAt, startsAt, title });
const day = sortBlocks([
  block("22:30", "Sleep"),
  block("07:00", "Wake up"),
  block("09:00", "Work"),
]);

describe("schedule", () => {
  it("sorts blocks by start time", () => {
    expect(day.map((entry) => entry.title)).toEqual(["Wake up", "Work", "Sleep"]);
  });

  it("finds the block that's on", () => {
    expect(currentIndex(day, minutesOf("07:00"))).toBe(0);
    expect(currentIndex(day, minutesOf("08:59"))).toBe(0);
    expect(currentIndex(day, minutesOf("12:00"))).toBe(1);
    expect(currentIndex(day, minutesOf("23:00"))).toBe(2);
  });

  it("keeps last night's block on before the first one starts", () => {
    expect(currentIndex(day, minutesOf("03:00"))).toBe(2);
  });

  it("has no current block in an empty day", () => {
    expect(currentIndex([], 600)).toBe(-1);
  });

  it("counts minutes until a time, across midnight", () => {
    expect(minutesUntil("09:00", minutesOf("07:30"))).toBe(90);
    expect(minutesUntil("07:00", minutesOf("22:30"))).toBe(510);
  });

  it("formats times and durations", () => {
    expect(formatTime("00:05")).toBe("12:05 AM");
    expect(formatTime("07:00")).toBe("7:00 AM");
    expect(formatTime("12:30")).toBe("12:30 PM");
    expect(formatTime("22:30")).toBe("10:30 PM");
    expect(formatDuration(45)).toBe("45m");
    expect(formatDuration(120)).toBe("2h");
    expect(formatDuration(150)).toBe("2h 30m");
  });
});
