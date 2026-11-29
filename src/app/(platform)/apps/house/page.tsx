import type { Metadata } from "next";

import { HouseSavings } from "@/modules/house/components/house-savings";
import { getHousePlan } from "@/modules/house/data/plan";

export const metadata: Metadata = { title: "House · HUB" };

export default async function HousePage() {
  const plan = await getHousePlan();
  return <HouseSavings initial={plan} />;
}
