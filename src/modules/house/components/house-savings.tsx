"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { saveHousePlan } from "../data/actions";
import {
  formatDollars,
  formatDuration,
  formatMonthYear,
  progress,
  projection,
  type HousePlan,
} from "../lib/plan";
import type { HouseFormState } from "../lib/schema";

import { HouseMeter } from "./house-meter";

const SLIDER_STEP = 500;
const initialState: HouseFormState = {};

/** Typed text → dollars, or null while it isn't a number yet. */
function toAmount(text: string): number | null {
  const cleaned = text.replace(/[$,\s]/g, "");
  if (cleaned === "") return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function Projection({ plan, today }: { plan: HousePlan; today: Date }) {
  const result = projection(plan, today);
  if (!result) {
    return <>Add a monthly amount to see when you&apos;ll get there.</>;
  }
  if (result.months === 0) {
    return <>Goal reached. Time to go house hunting!</>;
  }
  return (
    <>
      At {formatDollars(plan.monthly)} a month, you&apos;ll reach {formatDollars(plan.goal)} by{" "}
      <strong className="font-semibold text-foreground">{formatMonthYear(result.reachedBy)}</strong>{" "}
      ({formatDuration(result.months)}).
    </>
  );
}

export function HouseSavings({ initial, today }: { initial: HousePlan; today: string }) {
  const [state, formAction, pending] = useActionState(saveHousePlan, initialState);
  const [savedText, setSavedText] = useState(String(initial.saved));
  const [goalText, setGoalText] = useState(String(initial.goal));
  const [monthlyText, setMonthlyText] = useState(String(initial.monthly));

  // The picture and the projection follow what's typed, before it's saved.
  const plan: HousePlan = {
    saved: toAmount(savedText) ?? 0,
    goal: toAmount(goalText) || initial.goal,
    monthly: toAmount(monthlyText) ?? 0,
  };
  const percent = Math.round(progress(plan) * 100);
  const sliderMax = Math.max(plan.goal, plan.saved);
  const describedBy = state.error ? "house-error" : undefined;

  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <Card className="shadow-raised">
        <CardContent className="flex flex-col items-center gap-4 pt-6">
          <HouseMeter plan={plan} />
          <div className="text-center">
            <p className="text-4xl font-semibold tracking-tight tabular-nums">
              {formatDollars(plan.saved)}
            </p>
            <p className="text-sm text-muted-foreground tabular-nums">
              of {formatDollars(plan.goal)} · {percent}%
            </p>
          </div>
          <p className="text-center text-sm text-muted-foreground">
            <Projection plan={plan} today={new Date(today)} />
          </p>
        </CardContent>
      </Card>

      <Card className="shadow-raised">
        <CardContent className="pt-6">
          <form action={formAction} className="space-y-6" noValidate>
            <div className="space-y-3">
              <Label htmlFor="house-saved">Saved so far</Label>
              <input
                type="range"
                aria-label="Saved so far, slider"
                aria-valuetext={formatDollars(plan.saved)}
                min={0}
                max={sliderMax}
                step={SLIDER_STEP}
                value={Math.min(plan.saved, sliderMax)}
                onChange={(event) => setSavedText(event.target.value)}
                className="h-2 w-full cursor-pointer accent-app-teal"
              />
              <Input
                id="house-saved"
                name="saved"
                inputMode="decimal"
                autoComplete="off"
                value={savedText}
                onChange={(event) => setSavedText(event.target.value)}
                className="h-11 text-lg tabular-nums"
                aria-invalid={!!state.error || undefined}
                aria-describedby={describedBy}
              />
              <p className="text-sm text-muted-foreground">
                Check the savings account, then drag or type the balance.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="house-goal">Goal</Label>
                <Input
                  id="house-goal"
                  name="goal"
                  inputMode="decimal"
                  autoComplete="off"
                  value={goalText}
                  onChange={(event) => setGoalText(event.target.value)}
                  className="h-11 tabular-nums"
                  aria-describedby={describedBy}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="house-monthly">Added each month</Label>
                <Input
                  id="house-monthly"
                  name="monthly"
                  inputMode="decimal"
                  autoComplete="off"
                  value={monthlyText}
                  onChange={(event) => setMonthlyText(event.target.value)}
                  className="h-11 tabular-nums"
                  aria-describedby={describedBy}
                />
              </div>
            </div>

            {state.error && (
              <p id="house-error" role="alert" className="text-sm text-destructive">
                {state.error}
              </p>
            )}

            <div className="flex items-center gap-4">
              <Button type="submit" size="lg" className="h-11 px-6" disabled={pending}>
                {pending ? "Saving…" : "Save"}
              </Button>
              <p role="status" className="text-sm text-muted-foreground">
                {state.savedAt && !pending && !state.error ? "Saved" : ""}
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
