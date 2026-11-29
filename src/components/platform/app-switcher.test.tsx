import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AppSwitcher, type SwitcherApp } from "./app-switcher";

vi.mock("next/navigation", () => ({ usePathname: () => "/apps/house" }));

const apps: SwitcherApp[] = [
  { id: "finance", name: "Finance", href: "/apps/finance", icon: <span /> },
  { id: "house", name: "House", href: "/apps/house", icon: <span /> },
  { id: "food", name: "Food", href: "/apps/food", icon: <span />, disabled: true },
];

describe("AppSwitcher", () => {
  it("links HUB and every app, marking the current one", () => {
    Element.prototype.scrollIntoView = vi.fn();
    render(<AppSwitcher apps={apps} />);

    const nav = screen.getByRole("navigation", { name: "Apps" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "HUB" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Finance" })).toHaveAttribute("href", "/apps/finance");
    expect(screen.getByRole("link", { name: "Finance" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "House" })).toHaveAttribute("aria-current", "page");
  });

  it("shows coming-soon apps without a link", () => {
    Element.prototype.scrollIntoView = vi.fn();
    render(<AppSwitcher apps={apps} />);
    expect(screen.queryByRole("link", { name: /Food/ })).not.toBeInTheDocument();
    expect(screen.getByText("Food").closest("[data-disabled]")).toHaveTextContent(
      "Food (coming soon)",
    );
  });

  it("scrolls the current app into view", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<AppSwitcher apps={apps} />);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
