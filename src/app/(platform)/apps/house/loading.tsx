import { Skeleton } from "@/components/ui/skeleton";

export default function HouseLoading() {
  return (
    <div className="flex flex-1 flex-col items-center gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-12 w-48" />
      <Skeleton className="min-h-0 w-full max-w-sm flex-1 rounded-xl" />
    </div>
  );
}
