import { Badge } from "@/components/ui/badge";
import { AdminFaqStatus, mapFaqStatus } from "@/zustand/types/adminFaqT";

export default function KnowledgeBaseBadgeStatus({ status }: { status?: AdminFaqStatus }) {
  if (!status) return null;

  const { label, variant } = mapFaqStatus[status];

  return (
    <Badge variant={variant} className="capitalize">
      {label}
    </Badge>
  );
}
