import { notFound } from "next/navigation";

import { getActiveApp } from "@/platform/registry";

export default function FitnessLayout({ children }: { children: React.ReactNode }) {
  const app = getActiveApp("fitness");
  if (!app) notFound();

  return (
    <main
      data-accent={app.color}
      className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-gutter py-4"
    >
      <h1 className="sr-only">{app.name}</h1>
      {children}
    </main>
  );
}
