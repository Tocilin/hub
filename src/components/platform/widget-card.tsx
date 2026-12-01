import type { Route } from "next";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { appPath, type HubApp } from "@/platform/registry";

import { AppIcon } from "./app-icon";

const cardClass =
  "flex h-full min-h-32 flex-col gap-3 rounded-3xl border bg-card p-4 text-card-foreground shadow-raised";

/**
 * An app's widget on the HUB home: its icon and name, then whatever the app shows there.
 * The whole card opens the app. Coming-soon apps get a quiet, empty card.
 */
export function WidgetCard({ app, children }: { app: HubApp; children?: React.ReactNode }) {
  const header = (
    <span className="flex items-center gap-2">
      <AppIcon app={app} size="sm" />
      <span className="truncate text-sm font-semibold">{app.name}</span>
    </span>
  );

  if (app.status !== "active") {
    return (
      <div className={cn(cardClass, "bg-card/50 text-muted-foreground shadow-none")}>
        <span className="flex items-center gap-2 [&>span:first-child]:opacity-35 [&>span:first-child]:grayscale">
          <AppIcon app={app} size="sm" />
          <span className="truncate text-sm font-semibold">{app.name}</span>
        </span>
        <Badge variant="secondary" aria-hidden="true" className="mt-auto text-muted-foreground">
          Soon
        </Badge>
        <span className="sr-only">(coming soon)</span>
      </div>
    );
  }

  return (
    // appPath only produces routes for active apps, which each own a route folder.
    <Link
      href={appPath(app) as Route}
      data-tap-sound
      data-accent={app.color}
      // Widgets can be swiped (Finance); dragging the link itself would cancel the swipe.
      draggable={false}
      className={cn(
        cardClass,
        "outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        "duration-fast transition-transform ease-standard active:scale-[0.98]",
      )}
    >
      {header}
      {children}
    </Link>
  );
}
