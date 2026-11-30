import type { Metadata } from "next";

import { DaySchedule } from "@/modules/day/components/day-schedule";
import { getDayBlocks } from "@/modules/day/data/blocks";

export const metadata: Metadata = { title: "Day · HUB" };

export default async function DayPage() {
  return <DaySchedule blocks={await getDayBlocks()} />;
}
