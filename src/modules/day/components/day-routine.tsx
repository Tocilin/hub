"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { currentTime, sectionRange, WEEKDAY_ROUTINE } from "../lib/routine";

/** How often the current item is checked. */
export const TICK_MS = 30_000;

/**
 * Minutes since midnight on this device, or null until mounted: the server doesn't know
 * the device's time zone.
 */
function useNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const date = new Date();
      setNow(date.getHours() * 60 + date.getMinutes());
    };
    tick();
    const timer = setInterval(tick, TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/**
 * A flat list of the day: sections, and in each one time, icon, what and a note. It reads
 * the routine itself: its icons are functions, which can't come from a server component.
 */
export function DayRoutine() {
  const sections = WEEKDAY_ROUTINE;
  const now = useNow();
  const current = now === null ? undefined : currentTime(sections, now);

  return (
    <div lang="ru" className="mx-auto flex w-full max-w-2xl flex-col">
      <header className="pb-2">
        <h2 className="text-lg font-semibold">Понедельник — пятница</h2>
        <p className="text-sm text-muted-foreground">Ежедневная рутина</p>
      </header>

      {sections.map((section, index) => (
        <section
          key={section.title}
          aria-labelledby={`day-section-${index}`}
          className="border-b py-4 last:border-b-0"
        >
          <div className="flex items-baseline justify-between pb-2">
            <h3 id={`day-section-${index}`} className="font-semibold">
              {section.title}
            </h3>
            <span className="text-sm text-muted-foreground tabular-nums">
              {sectionRange(sections, index)}
            </span>
          </div>
          <ol className="flex flex-col">
            {section.items.map((item) => {
              const Icon = item.icon;
              const on = item.time === current;
              return (
                <li
                  key={item.time}
                  aria-current={on ? "time" : undefined}
                  className="flex items-center gap-3 py-2"
                >
                  <span
                    className={cn(
                      "w-11 shrink-0 text-sm text-muted-foreground tabular-nums",
                      on && "font-semibold text-primary",
                    )}
                  >
                    {item.time}
                  </span>
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground",
                      on && "bg-primary/15 text-primary",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block", on && "font-semibold")}>
                      {item.title}
                      {on && <span className="sr-only"> (сейчас)</span>}
                    </span>
                    {item.note && (
                      <span className="block text-sm text-muted-foreground">{item.note}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
