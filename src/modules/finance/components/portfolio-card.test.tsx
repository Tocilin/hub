import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PortfolioCard } from "./portfolio-card";

const portfolio = {
  asOf: "2026-12-01",
  currency: "USD",
  change: { amount: -4_321, percent: -0.7 },
  holdings: [
    { name: "Real estate", amount: 500_000, color: "amber" },
    { name: "Cash", amount: 12_345, color: "teal" },
  ],
} as const;

describe("PortfolioCard", () => {
  it("shows the total, the date and each holding with its amount and share", () => {
    render(<PortfolioCard portfolio={portfolio} />);

    const section = screen.getByRole("region", { name: "Portfolio" });
    expect(within(section).getByText("$512,345", { selector: "span" })).toBeInTheDocument();
    expect(within(section).getByText("Dec 1, 2026")).toBeInTheDocument();

    expect(within(section).getByText(/since last month/).parentElement?.textContent).toBe(
      "Down−$4,321 (−0.7%) since last month",
    );

    const rows = within(section).getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual(["Real estate$500,00098%", "Cash$12,3452%"]);
  });
});
