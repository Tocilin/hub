import { Skeleton } from "@/components/ui/skeleton";

export default function HouseLoading() {
  return (
    <div
      className="mx-auto flex w-full max-w-sm flex-col items-center gap-6"
      aria-busy="true"
      aria-label="Loading"
    >
      <Skeleton className="h-12 w-48" />
      <Skeleton className="aspect-square w-full max-w-80 rounded-xl" />
    </div>
  );
}
