import { notFound } from "next/navigation";

import { getActiveApp } from "@/platform/registry";

export default function HouseLayout({ children }: { children: React.ReactNode }) {
  const app = getActiveApp("house");
  if (!app) notFound();

  return (
    // The whole screen height below the header (3.5rem plus its 1px border).
    <main
      data-accent={app.color}
      className="mx-auto flex h-[calc(100dvh-3.5rem-1px)] w-full max-w-5xl flex-col px-gutter py-4"
    >
      <h1 className="sr-only">{app.name}</h1>
      {children}
    </main>
  );
}
