import { Skeleton } from "@/components/ui/skeleton";

export default function HouseLoading() {
  return (
    <div className="grid gap-6 md:grid-cols-2" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-[28rem] rounded-xl" />
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
}
