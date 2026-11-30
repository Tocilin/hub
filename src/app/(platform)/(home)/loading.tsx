import { Skeleton } from "@/components/ui/skeleton";

/** Shown at once when going home, while the widgets load. */
export default function HomeLoading() {
  return (
    <div className="flex min-h-dvh flex-col px-gutter">
      <div className="flex h-16 items-center justify-between">
        <p className="text-lg font-semibold tracking-tight">HUB</p>
        <Skeleton className="size-11 rounded-full" />
      </div>
      <div role="status" aria-label="Loading" className="grid grid-cols-2 gap-3 pt-2">
        <Skeleton className="col-span-2 h-36 rounded-3xl" />
        <Skeleton className="col-span-2 h-32 rounded-3xl" />
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-32 rounded-3xl" />
        <Skeleton className="h-32 rounded-3xl" />
      </div>
    </div>
  );
}
