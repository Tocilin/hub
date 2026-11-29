import { render, screen } from "@testing-library/react";
import { Wallet, House } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { AppSwitcher } from "./app-switcher";

vi.mock("next/navigation", () => ({ usePathname: () => "/apps/house" }));

const apps = [
  { id: "finance", name: "Finance", icon: Wallet, color: "green" as const },
  { id: "house", name: "House", icon: House, color: "teal" as const },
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

  it("scrolls the current app into view", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<AppSwitcher apps={apps} />);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
