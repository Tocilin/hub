import { MORNING_WORKOUT } from "../lib/workout";

const exerciseWord: Record<string, string> = {
  one: "упражнение",
  few: "упражнения",
  many: "упражнений",
  other: "упражнения",
};

/** Fitness on the HUB home: the morning workout at a glance. */
export function FitnessWidget() {
  const count = MORNING_WORKOUT.exercises.length;
  return (
    <div lang="ru" className="mt-auto flex flex-col gap-1">
      <p className="text-2xl font-semibold tracking-tight tabular-nums">
        {count}
        <span className="text-sm font-normal text-muted-foreground">
          {" "}
          {exerciseWord[new Intl.PluralRules("ru").select(count)]}
        </span>
      </p>
      <p className="text-xs text-muted-foreground">Около 15 минут</p>
    </div>
  );
}
