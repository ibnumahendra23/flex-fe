import { Layout } from "@/components/layout/Layout";
import { Skeleton } from "@/components/ui/skeleton";

const DetailSkeleton = () => {
  return (
    <Layout>
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-64 w-full rounded-md" />
      <Skeleton className="h-64 w-full rounded-md" />
    </Layout>
  );
};

export default DetailSkeleton;
