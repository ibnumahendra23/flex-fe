import { Badge } from "@/components/ui/badge";
import { AdminFeatureRequestPriority, AdminFeatureRequestStatus, mapFeatureRequestPriority, mapFeatureRequestStatus } from "@/zustand/types/adminFeatureRequestT";

export function AdminFeatureRequestStatusBadge({ status }: { status?: AdminFeatureRequestStatus }) {
  if (!status) return null;

  const config = mapFeatureRequestStatus[status] ?? { label: status, variant: "outline" as const };

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
}

export function AdminFeatureRequestPriorityBadge({ priority }: { priority?: AdminFeatureRequestPriority }) {
  if (!priority) return null;

  // const key = String(priority).toLowerCase();
  const config = mapFeatureRequestPriority[priority] ?? { label: priority, variant: "outline" as const };
  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
}
