import { Skeleton } from "@/components/ui/skeleton";

export default function DayLoading() {
  return (
    <div
      className="mx-auto flex w-full max-w-xl flex-col gap-2"
      aria-busy="true"
      aria-label="Loading"
    >
      <Skeleton className="mb-2 h-28 rounded-2xl" />
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-12 rounded-xl" />
      ))}
    </div>
  );
}
