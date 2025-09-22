import { Layout } from "@/components/layout/Layout";
import { Skeleton } from "@/components/ui/skeleton";

const DetailSkeleton = () => {
  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-64 w-full rounded-md" />
        <Skeleton className="h-64 w-full rounded-md" />
      </div>
    </Layout>
  );
};

export default DetailSkeleton;
