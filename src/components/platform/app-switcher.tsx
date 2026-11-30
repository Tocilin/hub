"use client";

import { LayoutGrid } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const itemClass =
  "flex h-11 shrink-0 items-center gap-2 rounded-xl pr-3 pl-1.5 text-sm font-medium text-foreground/80 outline-none transition-[color,background-color,transform] duration-fast ease-standard hover:text-foreground active:scale-95 active:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-muted aria-[current=page]:text-foreground";

/**
 * A row of apps for switching on the fly. It scrolls sideways when the apps don't fit,
 * and keeps the current one in view.
 */
export type SwitcherApp = {
  id: string;
  name: string;
  href: `/apps/${string}`;
  /**
   * The app's icon, already rendered. Icon components are functions, which can't be
   * passed from the server to this client component; rendered elements can.
   */
  icon: React.ReactNode;
  /** Coming soon: shown greyed out and not clickable. */
  disabled?: boolean;
};

export function AppSwitcher({ apps }: { apps: readonly SwitcherApp[] }) {
  const pathname = usePathname();
  const current = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    current.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname]);

  return (
    // The list is `relative` so hidden labels (sr-only, absolutely positioned) stay inside
    // its scroll area; otherwise they widen the page and iPad zooms it out to fit.
    <nav aria-label="Apps" className="min-w-0 flex-1">
      <ul className="relative flex [scrollbar-width:none] gap-1 overflow-x-auto overscroll-x-contain px-gutter py-1.5 [&::-webkit-scrollbar]:hidden">
        <li className="shrink-0">
          <Link
            href="/"
            data-tap-sound
            aria-current={pathname === "/" ? "page" : undefined}
            className={itemClass}
          >
            <span className="grid size-8 place-items-center rounded-[10px] bg-foreground text-background">
              <LayoutGrid aria-hidden="true" className="size-4" strokeWidth={1.75} />
            </span>
            HUB
          </Link>
        </li>
        {apps.map((app) => {
          const { href } = app;
          if (app.disabled) {
            return (
              <li key={app.id} className="shrink-0">
                <span
                  data-disabled=""
                  // Only the icon fades: the name keeps a readable (WCAG AA) contrast.
                  className={`${itemClass} cursor-default text-muted-foreground hover:text-muted-foreground active:scale-100 active:bg-transparent [&>span:first-child]:opacity-35 [&>span:first-child]:grayscale`}
                >
                  {app.icon}
                  {app.name}
                  <span className="sr-only"> (coming soon)</span>
                </span>
              </li>
            );
          }
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={app.id} className="shrink-0">
              <Link
                // Registry ids are dynamic; the route guard in each app's layout checks them.
                href={href as Route}
                data-tap-sound
                ref={active ? current : undefined}
                aria-current={active ? "page" : undefined}
                className={itemClass}
              >
                {app.icon}
                {app.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
