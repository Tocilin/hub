"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** Renders a timestamp in the viewer's own time zone (the server doesn't know it). */
export function LocalDateTime({ value }: { value: string }) {
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const date = new Date(value);

  return (
    <time dateTime={value} suppressHydrationWarning>
      {isClient
        ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
            date,
          )
        : null}
    </time>
  );
}
