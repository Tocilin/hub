import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FinanceWidget } from "./finance-widget";

const portfolio = {
  asOf: "2099-12-01",
  currency: "USD",
  holdings: [
    { name: "Real estate", amount: 300_000, color: "amber" },
    { name: "Cash", amount: 10_000, color: "teal" },
  ],
} as const;

const summary = {
  month: "2026-11-01",
  income: 4321.5,
  expenses: 1234.4,
  currency: "USD",
  syncedAt: "2026-12-01T06:05:00Z",
};

describe("FinanceWidget", () => {
  it("has the month and the portfolio as two pages to swipe", () => {
    render(<FinanceWidget summary={summary} portfolio={portfolio} />);
    expect(screen.getByText("November 2026")).toBeInTheDocument();
    expect(screen.getByText("$4,322")).toBeInTheDocument();
    expect(screen.getByText("$1,234")).toBeInTheDocument();
    expect(screen.getByText("Portfolio")).toBeInTheDocument();
    expect(screen.getByText("$310,000")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("still shows the portfolio when the month couldn't load", () => {
    render(<FinanceWidget summary={undefined} portfolio={portfolio} />);
    expect(screen.getByText("Couldn’t load")).toBeInTheDocument();
    expect(screen.getByText("Portfolio")).toBeInTheDocument();
  });

  it("is just the month before the first portfolio snapshot", () => {
    render(<FinanceWidget summary={summary} portfolio={null} />);
    expect(screen.getByText("$4,322")).toBeInTheDocument();
    expect(screen.queryByText("Portfolio")).not.toBeInTheDocument();
  });

  it("turns the page on a sideways swipe, and the swipe doesn't open the app", () => {
    const { container } = render(
      <a href="/apps/finance">
        <FinanceWidget summary={summary} portfolio={portfolio} />
      </a>,
    );
    const stack = container.querySelector("a > div")!;
    const track = stack.querySelector<HTMLElement>("[style]")!;
    expect(track.style.transform).toContain("0 *");

    fireEvent.pointerDown(stack, { clientX: 200, clientY: 10 });
    fireEvent.pointerUp(stack, { clientX: 100, clientY: 15 });
    expect(track.style.transform).toContain("-1 *");

    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    stack.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);

    fireEvent.pointerDown(stack, { clientX: 100, clientY: 10 });
    fireEvent.pointerUp(stack, { clientX: 104, clientY: 10 });
    const tap = new MouseEvent("click", { bubbles: true, cancelable: true });
    stack.dispatchEvent(tap);
    expect(tap.defaultPrevented).toBe(false);
  });
});
