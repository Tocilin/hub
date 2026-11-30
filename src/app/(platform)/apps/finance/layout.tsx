import { notFound } from "next/navigation";

import { getActiveApp } from "@/platform/registry";

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  const app = getActiveApp("finance");
  if (!app) notFound();

  return (
    <main data-accent={app.color} className="mx-auto w-full max-w-5xl flex-1 px-gutter py-6">
      <h1 className="sr-only">{app.name}</h1>
      {children}
    </main>
  );
}
