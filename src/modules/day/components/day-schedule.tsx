"use client";

import { Plus, Sparkles } from "lucide-react";
import { useActionState, useEffect, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

import { addStarterDay, saveDayBlock } from "../data/actions";
import {
  currentIndex,
  type DayBlock,
  formatDuration,
  formatTime,
  minutesOfDate,
  minutesUntil,
  sortBlocks,
} from "../lib/schedule";
import type { DayFormState } from "../lib/schema";

/** How often the "now" highlight moves on. */
export const TICK_MS = 30_000;

/**
 * Minutes since midnight on this device, or null until mounted: the server doesn't know
 * the device's time zone, so the highlight only appears in the browser.
 */
function useNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(minutesOfDate(new Date()));
    tick();
    const timer = setInterval(tick, TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** Which block is open in the editor: one by id, a new one, or none. */
type Editing = string | "new" | null;

export function DaySchedule({ blocks }: { blocks: readonly DayBlock[] }) {
  const sorted = sortBlocks(blocks);
  const now = useNow();
  const [editing, setEditing] = useState<Editing>(null);
  const current = now === null ? -1 : currentIndex(sorted, now);
  const on = sorted[current];
  const next = sorted.length > 1 ? sorted[(current + 1) % sorted.length] : undefined;

  if (sorted.length === 0 && editing === null) {
    return <EmptyDay onAdd={() => setEditing("new")} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      {on && now !== null && (
        <section
          aria-label="Now"
          className="rounded-2xl bg-primary/10 px-5 py-4 ring-1 ring-primary/15"
        >
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Now · since {formatTime(on.startsAt)}
          </p>
          <p className="mt-1 text-3xl font-semibold tracking-tight">{on.title}</p>
          {next && (
            <p className="mt-1 text-sm text-muted-foreground">
              Next: {next.title} in {formatDuration(minutesUntil(next.startsAt, now))}
            </p>
          )}
        </section>
      )}

      <ol aria-label="Typical day" className="flex flex-col gap-1">
        {sorted.map((block, index) =>
          editing === block.id ? (
            <li key={block.id}>
              <BlockEditor block={block} onDone={() => setEditing(null)} />
            </li>
          ) : (
            <li key={block.id}>
              <button
                type="button"
                onClick={() => setEditing(block.id)}
                aria-current={index === current ? "time" : undefined}
                aria-label={`${formatTime(block.startsAt)} ${block.title}${index === current ? ", now" : ""}. Edit`}
                className={cn(
                  "flex min-h-12 w-full items-center gap-4 rounded-xl px-3 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                  index === current && "bg-primary/10 hover:bg-primary/15",
                )}
              >
                <span
                  className={cn(
                    "w-20 shrink-0 text-sm text-muted-foreground tabular-nums",
                    index === current && "font-semibold text-primary",
                  )}
                >
                  {formatTime(block.startsAt)}
                </span>
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-base",
                    index === current && "font-semibold",
                  )}
                >
                  {block.title}
                </span>
              </button>
            </li>
          ),
        )}
      </ol>

      {editing === "new" ? (
        <BlockEditor onDone={() => setEditing(null)} />
      ) : (
        <Button
          variant="outline"
          size="lg"
          className="h-12 w-full rounded-xl"
          onClick={() => setEditing("new")}
        >
          <Plus aria-hidden="true" />
          Add a block
        </Button>
      )}
    </div>
  );
}

function EmptyDay({ onAdd }: { onAdd: () => void }) {
  const [state, formAction, pending] = useActionState<DayFormState>(addStarterDay, {});

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-6 text-center">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">Plan a typical day</h2>
        <p className="text-muted-foreground">
          Add blocks like “7:00 AM Wake up”. Each lasts until the next one starts.
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <form action={formAction}>
          <Button type="submit" size="lg" className="h-12 w-full rounded-xl" disabled={pending}>
            <Sparkles aria-hidden="true" />
            Start with a sample day
          </Button>
        </form>
        <Button variant="ghost" size="lg" className="h-12 w-full rounded-xl" onClick={onAdd}>
          <Plus aria-hidden="true" />
          Add my own block
        </Button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </div>
  );
}

function BlockEditor({ block, onDone }: { block?: DayBlock; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(saveDayBlock, {});
  const id = useId();

  // Close once the server has saved.
  useEffect(() => {
    if (state.savedAt) onDone();
  }, [state.savedAt, onDone]);

  return (
    <form
      action={formAction}
      aria-label={block ? `Edit ${block.title}` : "New block"}
      className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-raised"
      onKeyDown={(event) => event.key === "Escape" && onDone()}
    >
      {block && <input type="hidden" name="id" value={block.id} />}
      <div className="flex gap-3">
        <div className="flex w-32 shrink-0 flex-col gap-1.5">
          <Label htmlFor={`${id}-time`}>Starts at</Label>
          <Input
            id={`${id}-time`}
            name="startsAt"
            type="time"
            required
            defaultValue={block?.startsAt ?? ""}
            className="h-11"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Label htmlFor={`${id}-title`}>What</Label>
          <Input
            id={`${id}-title`}
            name="title"
            required
            maxLength={60}
            autoFocus
            autoComplete="off"
            placeholder="Breakfast"
            defaultValue={block?.title ?? ""}
            className="h-11"
          />
        </div>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        {block && (
          <Button
            type="submit"
            name="intent"
            value="delete"
            variant="destructive"
            size="lg"
            className="h-11"
            disabled={pending}
            // Deleting needs no time or title.
            formNoValidate
          >
            Delete
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="ml-auto h-11"
          onClick={onDone}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button type="submit" size="lg" className="h-11 px-5" disabled={pending}>
          {block ? "Save" : "Add"}
        </Button>
      </div>
    </form>
  );
}
