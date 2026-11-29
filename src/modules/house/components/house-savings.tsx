"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

import { saveHouseSavings } from "../data/actions";
import {
  formatDollars,
  formatDuration,
  formatMonthYear,
  progress,
  projection,
  type HousePlan,
} from "../lib/plan";
import type { HouseFormState } from "../lib/schema";

import { FILL_INSETS, HouseMeter } from "./house-meter";

const STEP = 500;
/** An unsaved change snaps back this long after the finger lifts. */
export const SNAP_BACK_MS = 3000;
const initialState: HouseFormState = {};

function Projection({ plan, today }: { plan: HousePlan; today: Date }) {
  const result = projection(plan, today);
  if (!result) return null;
  if (result.months === 0) return <>Goal reached. Time to go house hunting!</>;
  return (
    <>
      At {formatDollars(plan.monthly)} a month: {formatMonthYear(result.reachedBy)} (
      {formatDuration(result.months)})
    </>
  );
}

/**
 * The house fills up with what's saved. Drag up or down on the house to change the
 * amount, then Save; an unsaved change snaps back after a moment.
 */
export function HouseSavings({ initial, today }: { initial: HousePlan; today: string }) {
  const [state, formAction, pending] = useActionState(saveHouseSavings, initialState);
  const stored = initial.saved;
  const [value, setValue] = useState(stored);
  const snapBack = useRef<ReturnType<typeof setTimeout>>(undefined);

  const dirty = value !== stored;
  const plan: HousePlan = { ...initial, saved: value };
  const percent = Math.round(progress(plan) * 100);
  // Room above the goal, so an amount past it can still be shown and dragged.
  const max = Math.max(initial.goal, stored);

  function cancelSnapBack() {
    clearTimeout(snapBack.current);
  }

  // A save in flight or a fresh stored value means there's nothing to undo.
  useEffect(() => {
    if (pending) cancelSnapBack();
  }, [pending]);
  useEffect(() => cancelSnapBack, []);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-6">
      <div className="text-center">
        <p className="text-5xl font-semibold tracking-tight tabular-nums">{formatDollars(value)}</p>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          of {formatDollars(initial.goal)} · {percent}%
        </p>
      </div>

      <div className="relative w-full max-w-80">
        <HouseMeter plan={plan} />
        <Slider
          orientation="vertical"
          aria-label="Saved for the house"
          aria-valuetext={formatDollars(value)}
          min={0}
          max={max}
          step={STEP}
          value={[Math.min(value, max)]}
          // Radix calls onValueCommit before onValueChange, so the snap-back timer is
          // stopped when a drag starts, not on every change.
          onPointerDown={cancelSnapBack}
          onValueChange={([next]) => {
            if (next !== undefined) setValue(next);
          }}
          onValueCommit={([next]) => {
            cancelSnapBack();
            if (next !== undefined && next !== stored) {
              snapBack.current = setTimeout(() => setValue(stored), SNAP_BACK_MS);
            }
          }}
          style={FILL_INSETS}
          className={cn(
            // Covers the house, so a drag anywhere on it moves the level.
            "absolute inset-x-[10%] min-h-0 w-auto cursor-grab active:cursor-grabbing data-vertical:h-auto",
            "[&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-track]]:bg-transparent",
            "[&_[data-slot=slider-thumb]]:h-2.5 [&_[data-slot=slider-thumb]]:w-24 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-background [&_[data-slot=slider-thumb]]:bg-foreground [&_[data-slot=slider-thumb]]:shadow-raised",
          )}
        />
      </div>

      <p className="min-h-5 text-center text-sm text-muted-foreground">
        <Projection plan={plan} today={new Date(today)} />
      </p>

      {/* The slider stays outside the form: after an action React resets the form, and
          Radix resets a slider inside it to its first value. */}
      {/* Space is kept for the button, so the house doesn't jump when it appears. */}
      <form
        action={formAction}
        onSubmit={cancelSnapBack}
        className="flex min-h-16 w-full flex-col items-center gap-2"
      >
        <input type="hidden" name="saved" value={value} />
        {dirty || pending ? (
          <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={pending}>
            {pending ? "Saving…" : `Save ${formatDollars(value)}`}
          </Button>
        ) : (
          <p className="pt-3 text-sm text-muted-foreground">Drag the house up or down</p>
        )}
        {state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        <p role="status" className="sr-only">
          {state.savedAt && !dirty && !pending ? "Saved" : ""}
        </p>
      </form>
    </div>
  );
}
