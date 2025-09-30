import { Badge } from "@/components/ui/badge";
import { AdminFaqType, mapFaqType } from "@/zustand/types/adminFaqT";

export default function KnowledgeBaseBadgeType({ type }: { type?: AdminFaqType }) {
  if (!type) return null;

  const { label, variant } = mapFaqType[type];

  return (
    <Badge variant={variant} className="capitalize">
      {label}
    </Badge>
  );
}
