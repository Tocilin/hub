import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("switches the chart from the menu and remembers the pick", async () => {
    const user = userEvent.setup();
    const { container } = render(<PortfolioCard portfolio={portfolio} />);
    const kind = () =>
      container.querySelector("[data-chart-kind]")?.getAttribute("data-chart-kind");

    const picker = screen.getByRole("combobox", { name: "Chart" });
    expect(picker).toHaveTextContent("Bar");
    expect(kind()).toBe("bar");

    await user.click(picker);
    await user.click(await screen.findByRole("option", { name: "Pie" }));
    expect(kind()).toBe("pie");
    expect(window.localStorage.getItem("hub.finance.portfolio-chart")).toBe("pie");

    await user.click(screen.getByRole("combobox", { name: "Chart" }));
    await user.click(await screen.findByRole("option", { name: "Treemap" }));
    expect(screen.getByRole("combobox", { name: "Chart" })).toHaveTextContent("Treemap");
    expect(kind()).toBe("treemap");
  });
});
