import { render, screen } from "@testing-library/react";
import { Wallet } from "lucide-react";
import { describe, expect, it } from "vitest";

import type { HubApp } from "@/platform/registry";

import { WidgetCard } from "./widget-card";

const app: HubApp = {
  id: "finance",
  name: "Finance",
  icon: Wallet,
  color: "green",
  status: "active",
};

describe("WidgetCard", () => {
  it("opens the app, in the app's accent, with a tap sound", () => {
    render(
      <WidgetCard app={app}>
        <p>Earned $10</p>
      </WidgetCard>,
    );
    const link = screen.getByRole("link", { name: /Finance.*Earned \$10/ });
    expect(link).toHaveAttribute("href", "/apps/finance");
    expect(link).toHaveAttribute("data-accent", "green");
    expect(link).toHaveAttribute("data-tap-sound");
  });

  it("is an empty, non-interactive card while coming soon", () => {
    render(
      <WidgetCard app={{ ...app, status: "coming-soon" }}>
        <p>Earned $10</p>
      </WidgetCard>,
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByText("Earned $10")).not.toBeInTheDocument();
    expect(screen.getByText("(coming soon)")).toBeInTheDocument();
  });
});
