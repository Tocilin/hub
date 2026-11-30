import type { Metadata } from "next";

import { DayRoutine } from "@/modules/day/components/day-routine";

export const metadata: Metadata = { title: "Day · HUB" };

export default function DayPage() {
  return <DayRoutine />;
}
