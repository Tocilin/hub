import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MORNING_WORKOUT } from "../lib/workout";
import { WorkoutList } from "./workout-list";

describe("WorkoutList", () => {
  it("lists every exercise with its dose and how-to", () => {
    render(<WorkoutList workout={MORNING_WORKOUT} />);
    const items = within(screen.getByRole("list", { name: "Упражнения" })).getAllByRole("listitem");
    expect(items).toHaveLength(MORNING_WORKOUT.exercises.length);
    expect(items[0]).toHaveTextContent("Приседания");
    expect(items[0]).toHaveTextContent("2 × 15");
  });

  it("shows any number of exercises", () => {
    render(
      <WorkoutList
        workout={{
          ...MORNING_WORKOUT,
          exercises: MORNING_WORKOUT.exercises.slice(0, 2),
        }}
      />,
    );
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Приседания",
      "Отжимания",
    ]);
  });
});
