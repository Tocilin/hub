import type { AppColor, HubApp } from "@/platform/registry";
import { cn } from "@/lib/utils";

// Literal class names so Tailwind can detect them.
export const appColorClass: Record<AppColor, string> = {
  blue: "bg-app-blue",
  green: "bg-app-green",
  amber: "bg-app-amber",
  rose: "bg-app-rose",
  violet: "bg-app-violet",
  teal: "bg-app-teal",
  fuchsia: "bg-app-fuchsia",
  slate: "bg-app-slate",
};

/** The same colors for SVG shapes. */
export const appFillClass: Record<AppColor, string> = {
  blue: "fill-app-blue",
  green: "fill-app-green",
  amber: "fill-app-amber",
  rose: "fill-app-rose",
  violet: "fill-app-violet",
  teal: "fill-app-teal",
  fuchsia: "fill-app-fuchsia",
  slate: "fill-app-slate",
};

const sizeClass = {
  sm: "size-8 rounded-md [&_svg]:size-4",
  lg: "size-16 rounded-xl [&_svg]:size-8",
};

/** An app's identity mark: its icon on its color. Decorative — always pair it with the app name. */
export function AppIcon({
  app,
  size = "lg",
  className,
}: {
  app: Pick<HubApp, "icon" | "color">;
  size?: keyof typeof sizeClass;
  className?: string;
}) {
  const Icon = app.icon;
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center text-app-foreground shadow-raised",
        appColorClass[app.color],
        sizeClass[size],
        className,
      )}
    >
      <Icon aria-hidden="true" strokeWidth={1.75} />
    </span>
  );
}
