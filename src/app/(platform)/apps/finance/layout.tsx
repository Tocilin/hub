import { notFound } from "next/navigation";

import { AppIcon } from "@/components/platform/app-icon";
import { AppShell } from "@/components/platform/app-shell";
import { getActiveApp } from "@/platform/registry";

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  const app = getActiveApp("finance");
  if (!app) notFound();

  return (
    <AppShell title={app.name} identity={<AppIcon app={app} size="sm" />}>
      {children}
    </AppShell>
  );
}
