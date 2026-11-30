import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HouseWidget } from "./house-widget";

describe("HouseWidget", () => {
  it("shows the amount saved toward the goal", () => {
    render(<HouseWidget plan={{ goal: 200_000, saved: 10_000, monthly: 10_000 }} />);
    expect(screen.getByText("$10,000")).toBeInTheDocument();
    expect(screen.getByText("5%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Saved for the house" })).toHaveAttribute(
      "aria-valuenow",
      "5",
    );
  });
});
