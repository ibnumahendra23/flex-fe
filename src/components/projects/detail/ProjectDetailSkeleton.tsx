import { Skeleton } from "@/components/ui/skeleton";

export const ProjectDetailSkeleton = () => {
  return (
    <div className="space-y-6">
      <Skeleton className="h-56 w-full rounded-xl" />

      <Skeleton className="h-12 w-full rounded-lg" />

      <div className="space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-[500px] w-full rounded-lg" />
      </div>
    </div>
  );
};

