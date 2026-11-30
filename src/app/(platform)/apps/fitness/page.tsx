import type { Metadata } from "next";

import { WorkoutList } from "@/modules/fitness/components/workout-list";
import { MORNING_WORKOUT } from "@/modules/fitness/lib/workout";

export const metadata: Metadata = { title: "Fitness · HUB" };

export default function FitnessPage() {
  return <WorkoutList workout={MORNING_WORKOUT} />;
}
