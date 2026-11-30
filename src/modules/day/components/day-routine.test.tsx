import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DayRoutine } from "./day-routine";

describe("DayRoutine", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-30T11:40:00"));
  });
  afterEach(() => vi.useRealTimers());

  it("shows the sections with their items and notes", () => {
    render(<DayRoutine />);
    const morning = screen.getByRole("region", { name: "Утро" });
    expect(morning).toHaveTextContent("5:15–6:00");
    expect(within(morning).getAllByRole("listitem")).toHaveLength(5);
    expect(morning).toHaveTextContent("Разминка3 минуты · лёгкая разминка тела");
    expect(screen.getAllByRole("region")).toHaveLength(4);
  });

  it("marks the item that's on now", () => {
    render(<DayRoutine />);
    const current = screen
      .getAllByRole("listitem")
      .filter((item) => item.hasAttribute("aria-current"));
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("11:30Обед (сейчас)30 минут");
  });
});
