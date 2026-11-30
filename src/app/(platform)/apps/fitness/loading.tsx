import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mx-auto flex w-full max-w-2xl flex-col gap-3"
    >
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-4 w-32" />
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className="flex items-center gap-3 py-1">
          <Skeleton className="size-10 shrink-0 rounded-lg" />
          <Skeleton className="h-5 flex-1" />
        </div>
      ))}
    </div>
  );
}
