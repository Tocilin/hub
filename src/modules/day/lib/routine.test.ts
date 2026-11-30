import { describe, expect, it } from "vitest";

import { currentTime, minutesOf, sectionRange, WEEKDAY_ROUTINE } from "./routine";

describe("weekday routine", () => {
  it("lists every section in time order", () => {
    const times = WEEKDAY_ROUTINE.flatMap((section) => section.items.map((item) => item.time));
    expect(times.map(minutesOf)).toEqual([...times.map(minutesOf)].sort((a, b) => a - b));
    expect(new Set(times).size).toBe(times.length);
  });

  it("gives each section the range up to the next one", () => {
    expect(WEEKDAY_ROUTINE.map((_, index) => sectionRange(WEEKDAY_ROUTINE, index))).toEqual([
      "5:15–6:00",
      "6:00–16:00",
      "16:00–20:45",
      "20:45–5:15",
    ]);
  });

  it("finds the item that's on", () => {
    expect(currentTime(WEEKDAY_ROUTINE, minutesOf("5:15"))).toBe("5:15");
    expect(currentTime(WEEKDAY_ROUTINE, minutesOf("10:00"))).toBe("7:00");
    expect(currentTime(WEEKDAY_ROUTINE, minutesOf("23:00"))).toBe("21:15");
    // Before the day starts, last night's sleep is still on.
    expect(currentTime(WEEKDAY_ROUTINE, minutesOf("3:00"))).toBe("21:15");
  });
});
