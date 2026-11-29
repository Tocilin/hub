import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { HouseSavings } from "./house-savings";

vi.mock("../data/actions", () => ({ saveHousePlan: vi.fn(async () => ({})) }));

const today = "2026-11-29T15:00:00.000Z";

function renderSavings(saved = 10_000) {
  return render(<HouseSavings initial={{ goal: 200_000, saved, monthly: 10_000 }} today={today} />);
}

describe("HouseSavings", () => {
  it("shows the amount, share and projected month", () => {
    renderSavings();
    expect(screen.getByText("$10,000")).toBeInTheDocument();
    expect(screen.getByText("of $200,000 · 5%")).toBeInTheDocument();
    expect(screen.getByText("June 2028")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "House 5% full: $10,000 of $200,000" })).toBeVisible();
  });

  it("follows the slider before saving", () => {
    renderSavings();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "100000" } });
    expect(screen.getByText("of $200,000 · 50%")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Saved so far" })).toHaveValue("100000");
  });

  it("follows typed amounts and says when the goal is reached", async () => {
    const user = userEvent.setup();
    renderSavings();
    const field = screen.getByRole("textbox", { name: "Saved so far" });
    await user.clear(field);
    await user.type(field, "200000");
    expect(screen.getByText(/Goal reached/)).toBeInTheDocument();
  });

  it("asks for a monthly amount when there is none", async () => {
    const user = userEvent.setup();
    renderSavings();
    await user.clear(screen.getByLabelText("Added each month"));
    expect(screen.getByText(/Add a monthly amount/)).toBeInTheDocument();
  });
});
