import type { Metadata } from "next";

import { HouseSavings } from "@/modules/house/components/house-savings";
import { getHousePlan } from "@/modules/house/data/plan";

export const metadata: Metadata = { title: "House · HUB" };

export default async function HousePage() {
  const plan = await getHousePlan();
  // "Reached by" counts from this month; computed here so server and browser agree.
  return <HouseSavings initial={plan} today={new Date().toISOString()} />;
}
