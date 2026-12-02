import { formatDollars, type HousePlan, progress } from "../lib/plan";

/** House on the HUB home: how much is saved, as a bar toward the goal. */
export function HouseWidget({ plan }: { plan: HousePlan | null }) {
  if (!plan) return <p className="text-sm text-muted-foreground">Couldn’t load</p>;
  const share = progress(plan);
  const percent = Math.round(share * 100);

  return (
    <div className="mt-auto flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">
          {formatDollars(plan.saved)}
          <span className="text-sm font-normal text-muted-foreground">
            {" "}
            of {formatDollars(plan.goal)}
          </span>
        </p>
        <span className="text-sm font-semibold text-primary tabular-nums">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Saved for the house"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 overflow-hidden rounded-pill bg-primary/15"
      >
        <div
          className="h-full origin-left rounded-pill bg-primary"
          style={{ transform: `scaleX(${share})` }}
        />
      </div>
    </div>
  );
}
