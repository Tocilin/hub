"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

import { saveHouseSavings } from "../data/actions";
import { formatDollars, progress, type HousePlan } from "../lib/plan";
import type { HouseFormState } from "../lib/schema";

import { ASPECT_RATIO, FILL_INSETS, HouseMeter } from "./house-meter";

const STEP = 500;
/** An unsaved change snaps back this long after the finger lifts. */
export const SNAP_BACK_MS = 3000;
const initialState: HouseFormState = {};

/**
 * The largest width for a box of this aspect ratio that fits inside the element, kept
 * up to date as it resizes. (CSS container units would do this, but Chrome resolves
 * `cqh` to 0 inside a flex item sized by `flex: 1`.)
 */
function useFittedWidth(aspectRatio: number) {
  const [width, setWidth] = useState<number>();
  const observer = useRef<ResizeObserver>(undefined);

  const ref = useCallback(
    (element: HTMLElement | null) => {
      observer.current?.disconnect();
      if (!element) return;
      observer.current = new ResizeObserver(([entry]) => {
        if (!entry) return;
        const { width: available, height } = entry.contentRect;
        setWidth(Math.floor(Math.min(available, height * aspectRatio)));
      });
      observer.current.observe(element);
    },
    [aspectRatio],
  );

  return [ref, width] as const;
}

/**
 * The house fills up with what's saved. Drag up or down on the house to change the
 * amount, then Save; an unsaved change snaps back after a moment.
 */
export function HouseSavings({ initial }: { initial: HousePlan }) {
  const [state, formAction, pending] = useActionState(saveHouseSavings, initialState);
  const stored = initial.saved;
  const [value, setValue] = useState(stored);
  const snapBack = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [measureHouseSpace, houseWidth] = useFittedWidth(ASPECT_RATIO);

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
    // Fills the screen below the header: amount on top, the house takes all the height
    // that's left, and a slot at the bottom for Save.
    <div className="flex min-h-0 flex-1 flex-col items-center gap-4">
      <div className="text-center">
        <p className="text-5xl font-semibold tracking-tight tabular-nums">{formatDollars(value)}</p>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          of {formatDollars(initial.goal)} · {percent}%
        </p>
      </div>

      {/* The house is as big as fits in both directions of the space left. */}
      <div
        ref={measureHouseSpace}
        className="flex min-h-0 w-full flex-1 items-center justify-center"
      >
        <div
          className="relative"
          style={{
            aspectRatio: ASPECT_RATIO,
            // Until measured (first paint, tests): a close estimate, so the house doesn't
            // start oversized and jump.
            width: houseWidth ?? `min(100%, calc((100dvh - 12rem) * ${ASPECT_RATIO}))`,
          }}
        >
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
      </div>

      {/* The slider stays outside the form: after an action React resets the form, and
          Radix resets a slider inside it to its first value. */}
      {/* Space is kept for the button, so the house doesn't jump when it appears. */}
      <form
        action={formAction}
        onSubmit={cancelSnapBack}
        className="flex min-h-12 w-full max-w-sm flex-col items-center gap-2"
      >
        <input type="hidden" name="saved" value={value} />
        {(dirty || pending) && (
          <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={pending}>
            {pending && <Spinner aria-hidden="true" role={undefined} aria-label={undefined} />}
            {pending ? "Saving…" : `Save ${formatDollars(value)}`}
          </Button>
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
