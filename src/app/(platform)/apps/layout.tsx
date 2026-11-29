import { AppSwitcher } from "@/components/platform/app-switcher";
import { getLauncherApps } from "@/platform/registry";

/**
 * Shared by every app: a sticky header for switching between apps on the fly. It stays
 * mounted while you switch, so only the page below changes.
 */
export default function AppsLayout({ children }: { children: React.ReactNode }) {
  const apps = getLauncherApps()
    .filter((app) => app.status === "active")
    .map(({ id, name, icon, color }) => ({ id, name, icon, color }));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex h-14 items-center border-b bg-background/85 backdrop-blur-md">
        <AppSwitcher apps={apps} />
      </header>
      {children}
    </div>
  );
}
