import { Settings } from "lucide-react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";

import { WidgetCard } from "@/components/platform/widget-card";
import { Button } from "@/components/ui/button";
import { DayWidget } from "@/modules/day/components/day-widget";
import { FinanceWidget } from "@/modules/finance/components/finance-widget";
import { getLatestMonthlySummary } from "@/modules/finance/data/monthly-summary";
import { getPortfolio } from "@/modules/finance/data/portfolio";
import { FitnessWidget } from "@/modules/fitness/components/fitness-widget";
import { HouseWidget } from "@/modules/house/components/house-widget";
import { getHousePlan } from "@/modules/house/data/plan";
import { getLauncherApps } from "@/platform/registry";

/** Apps whose widget spans the full width; the rest take half. */
const WIDE = new Set(["finance", "house"]);

/** A failed widget shows "Couldn't load" instead of breaking the home screen. */
async function settle<T>(load: Promise<T>): Promise<T | undefined> {
  try {
    return await load;
  } catch (error) {
    // Next's own signals (dynamic rendering, redirects) must pass through.
    unstable_rethrow(error);
    console.error("A home widget failed to load", error);
    return undefined;
  }
}

export default async function HomePage() {
  const [summary, portfolio, housePlan] = await Promise.all([
    settle(getLatestMonthlySummary()),
    settle(getPortfolio()),
    settle(getHousePlan()),
  ]);

  const widgets: Record<string, React.ReactNode> = {
    finance: <FinanceWidget summary={summary} portfolio={portfolio} />,
    house: <HouseWidget plan={housePlan ?? null} />,
    day: <DayWidget />,
    fitness: <FitnessWidget />,
  };

  return (
    <div className="flex min-h-dvh flex-col px-gutter">
      <header className="flex h-16 items-center justify-between">
        <p className="text-lg font-semibold tracking-tight">HUB</p>
        <Button variant="ghost" size="icon-lg" className="size-11 rounded-pill" asChild>
          <Link href="/settings" aria-label="Settings">
            <Settings aria-hidden="true" className="size-5" />
          </Link>
        </Button>
      </header>
      <main className="flex-1 pt-2 pb-12">
        <h1 className="sr-only">Apps</h1>
        <ul aria-label="Apps" className="grid grid-cols-2 gap-3">
          {getLauncherApps().map((app) => (
            <li key={app.id} className={WIDE.has(app.id) ? "col-span-2" : undefined}>
              <WidgetCard app={app}>{widgets[app.id]}</WidgetCard>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
