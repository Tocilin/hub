import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HouseSavings, SNAP_BACK_MS } from "./house-savings";

vi.mock("../data/actions", () => ({ saveHouseSavings: vi.fn(async () => ({})) }));

const today = "2026-11-29T15:00:00.000Z";

function renderSavings(saved = 10_000) {
  return render(<HouseSavings initial={{ goal: 200_000, saved, monthly: 10_000 }} today={today} />);
}

/** Radix moves the slider by keyboard; a step is $500, Page Up is ten steps. */
function press(key: string) {
  fireEvent.keyDown(screen.getByRole("slider", { name: "Saved for the house" }), { key });
}

describe("HouseSavings", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("shows the amount, share and projected month, with nothing to save", () => {
    renderSavings();
    expect(screen.getByText("$10,000")).toBeInTheDocument();
    expect(screen.getByText("of $200,000 · 5%")).toBeInTheDocument();
    expect(screen.getByText(/June 2028/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "House 5% full: $10,000 of $200,000" })).toBeVisible();
    expect(screen.queryByRole("button", { name: /Save/ })).not.toBeInTheDocument();
  });

  it("offers to save a changed amount", () => {
    renderSavings();
    press("PageUp");
    expect(screen.getByText("$15,000")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save $15,000" })).toBeInTheDocument();
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "$15,000");
  });

  it("snaps back when the change isn't saved", () => {
    renderSavings();
    press("PageUp");
    act(() => vi.advanceTimersByTime(SNAP_BACK_MS - 100));
    expect(screen.getByText("$15,000")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByText("$10,000")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Save/ })).not.toBeInTheDocument();
  });

  it("keeps a change while saving", () => {
    renderSavings();
    press("PageUp");
    fireEvent.submit(screen.getByRole("button", { name: "Save $15,000" }).closest("form")!);
    act(() => vi.advanceTimersByTime(SNAP_BACK_MS * 2));
    expect(screen.getByText("$15,000")).toBeInTheDocument();
  });

  it("says when the goal is reached", () => {
    renderSavings(200_000);
    expect(screen.getByText(/Goal reached/)).toBeInTheDocument();
  });
});
