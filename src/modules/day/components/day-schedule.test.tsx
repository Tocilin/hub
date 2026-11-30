import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DaySchedule, TICK_MS } from "./day-schedule";

vi.mock("../data/actions", () => ({
  saveDayBlock: vi.fn(async () => ({})),
  addStarterDay: vi.fn(async () => ({})),
}));

const blocks = [
  { id: "c", startsAt: "22:30", title: "Sleep" },
  { id: "a", startsAt: "07:00", title: "Wake up" },
  { id: "b", startsAt: "09:00", title: "Work" },
];

function renderAt(time: string) {
  vi.setSystemTime(new Date(`2026-11-30T${time}:00`));
  return render(<DaySchedule blocks={blocks} />);
}

describe("DaySchedule", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("lists the day in order and highlights the block that's on", () => {
    renderAt("10:15");
    const items = screen.getAllByRole("button", { name: /Edit$/ });
    expect(items.map((item) => item.getAttribute("aria-label"))).toEqual([
      "7:00 AM Wake up. Edit",
      "9:00 AM Work, now. Edit",
      "10:30 PM Sleep. Edit",
    ]);
    const now = screen.getByRole("region", { name: "Now" });
    expect(now).toHaveTextContent("Now · since 9:00 AM");
    expect(now).toHaveTextContent("Work");
    expect(now).toHaveTextContent("Next: Sleep in 12h 15m");
  });

  it("moves the highlight on as time passes", () => {
    renderAt("08:59");
    expect(screen.getByRole("region", { name: "Now" })).toHaveTextContent("Wake up");
    act(() => vi.advanceTimersByTime(TICK_MS));
    expect(screen.getByRole("region", { name: "Now" })).toHaveTextContent("Work");
  });

  it("opens a block to edit, and closes it on cancel", () => {
    renderAt("10:15");
    fireEvent.click(screen.getByRole("button", { name: "7:00 AM Wake up. Edit" }));
    const editor = screen.getByRole("form", { name: "Edit Wake up" });
    expect(screen.getByLabelText("Starts at")).toHaveValue("07:00");
    expect(screen.getByLabelText("What")).toHaveValue("Wake up");
    expect(editor).toContainElement(screen.getByRole("button", { name: "Delete" }));

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  it("adds a block from an empty form", () => {
    renderAt("10:15");
    fireEvent.click(screen.getByRole("button", { name: "Add a block" }));
    expect(screen.getByRole("form", { name: "New block" })).toBeInTheDocument();
    expect(screen.getByLabelText("What")).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("offers a sample day when there are no blocks", () => {
    vi.setSystemTime(new Date("2026-11-30T10:00:00"));
    render(<DaySchedule blocks={[]} />);
    expect(screen.getByRole("heading", { name: "Plan a typical day" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start with a sample day" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add my own block" }));
    expect(screen.getByRole("form", { name: "New block" })).toBeInTheDocument();
  });
});
