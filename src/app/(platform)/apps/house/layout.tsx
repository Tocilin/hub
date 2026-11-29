import { notFound } from "next/navigation";

import { AppIcon } from "@/components/platform/app-icon";
import { AppShell } from "@/components/platform/app-shell";
import { getActiveApp } from "@/platform/registry";

export default function HouseLayout({ children }: { children: React.ReactNode }) {
  const app = getActiveApp("house");
  if (!app) notFound();

  return (
    <AppShell
      title={app.name}
      identity={<AppIcon app={app} size="sm" />}
      // House uses the whole screen height below the header (3.5rem plus its 1px border).
      className="flex h-[calc(100dvh-3.5rem-1px)] flex-col py-4"
    >
      {children}
    </AppShell>
  );
}
