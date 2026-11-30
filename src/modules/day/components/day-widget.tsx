"use client";

import { useEffect, useState } from "react";

import { currentTime, WEEKDAY_ROUTINE } from "../lib/routine";

/** Day on the HUB home: what's on now and what's next, on this device's clock. */
export function DayWidget() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const date = new Date();
      setNow(date.getHours() * 60 + date.getMinutes());
    };
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);

  const items = WEEKDAY_ROUTINE.flatMap((section) => section.items);
  const time = now === null ? undefined : currentTime(WEEKDAY_ROUTINE, now);
  const index = items.findIndex((item) => item.time === time);
  const on = items[index];
  const next = index === -1 ? undefined : items[(index + 1) % items.length];

  return (
    <div lang="ru" className="mt-auto flex min-h-14 flex-col gap-1">
      {on && next && (
        <>
          <p className="text-xs font-semibold text-primary">Сейчас</p>
          <p className="line-clamp-2 leading-snug font-semibold">{on.title}</p>
          <p className="truncate text-xs text-muted-foreground">
            Далее: {next.time} {next.title}
          </p>
        </>
      )}
    </div>
  );
}
