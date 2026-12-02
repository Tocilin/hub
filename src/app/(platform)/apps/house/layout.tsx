import { notFound } from "next/navigation";

import { getActiveApp } from "@/platform/registry";

export default function HouseLayout({ children }: { children: React.ReactNode }) {
  const app = getActiveApp("house");
  if (!app) notFound();

  return (
    <main
      data-accent={app.color}
      className="mx-auto flex h-below-header w-full max-w-5xl flex-col px-gutter py-4"
    >
      <h1 className="sr-only">{app.name}</h1>
      {children}
    </main>
  );
}
