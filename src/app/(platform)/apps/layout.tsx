import { AppIcon } from "@/components/platform/app-icon";
import { AppSwitcher, type SwitcherApp } from "@/components/platform/app-switcher";
import { appPath, getLauncherApps } from "@/platform/registry";

/**
 * Shared by every app: a sticky header for switching between apps on the fly. It stays
 * mounted while you switch, so only the page below changes.
 */
export default function AppsLayout({ children }: { children: React.ReactNode }) {
  // Every app on the launcher; coming-soon ones are greyed out and not clickable.
  const apps: SwitcherApp[] = getLauncherApps().map((app) => ({
    id: app.id,
    name: app.name,
    href: appPath(app),
    icon: <AppIcon app={app} size="sm" />,
    disabled: app.status !== "active",
  }));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex h-header items-center border-b bg-background/85 backdrop-blur-md">
        <AppSwitcher apps={apps} />
      </header>
      {children}
    </div>
  );
}
