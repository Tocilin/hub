"use client";

import { ErrorState } from "@/components/platform/status-states";
import { Button } from "@/components/ui/button";

export default function DayError({ reset }: { error: Error; reset: () => void }) {
  return (
    <ErrorState
      title="Couldn't load Day"
      description="Please try again in a moment."
      action={
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
      }
    />
  );
}
