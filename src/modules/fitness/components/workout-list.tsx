import Image from "next/image";

import type { Workout } from "../lib/workout";

/** The workout as a plain numbered list: name, dose, muscles and how to do it. */
export function WorkoutList({ workout }: { workout: Workout }) {
  return (
    <div lang="ru" className="mx-auto flex w-full max-w-2xl flex-col">
      <header className="pb-2">
        <h2 className="text-lg font-semibold">{workout.title}</h2>
        <p className="text-sm text-muted-foreground">{workout.summary}</p>
      </header>

      <ol aria-label="Упражнения" className="flex flex-col">
        {workout.exercises.map((exercise, index) => (
          <li key={exercise.name} className="flex gap-3 border-b py-4 last:border-b-0">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/15 font-semibold text-primary tabular-nums"
            >
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-semibold">{exercise.name}</h3>
                <span className="shrink-0 text-sm font-medium text-primary tabular-nums">
                  {exercise.dose}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{exercise.muscles}</p>
              <p className="text-sm">{exercise.how}</p>
              {exercise.image && (
                <Image
                  src={exercise.image}
                  alt={exercise.name}
                  width={640}
                  height={400}
                  className="mt-2 w-full rounded-lg object-cover"
                />
              )}
            </div>
          </li>
        ))}
      </ol>

      <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{workout.rest}</p>
    </div>
  );
}
