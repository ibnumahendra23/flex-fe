import { Badge } from "@/components/ui/badge";
import { AdminFeatureRequestPriority, AdminFeatureRequestStatus } from "@/zustand/types/adminFeatureRequestT";

const STATUS_LABELS: Record<AdminFeatureRequestStatus, { label: string; variant: "default" | "secondary" | "outline" | "destructive" | "success" | "warning" }> = {
  pending: { label: "In afwachting", variant: "secondary" },
  in_progress: { label: "In ontwikkeling", variant: "default" },
  completed: { label: "Afgerond", variant: "success" },
  rejected: { label: "Afgewezen", variant: "destructive" },
};

const PRIORITY_LABELS: Record<AdminFeatureRequestPriority, { label: string; variant: "default" | "secondary" | "outline" | "destructive" | "warning" }> = {
  low: { label: "Laag", variant: "outline" },
  medium: { label: "Normaal", variant: "secondary" },
  high: { label: "Hoog", variant: "warning" },
  urgent: { label: "Urgent", variant: "destructive" },
};

export function AdminFeatureRequestStatusBadge({ status }: { status?: AdminFeatureRequestStatus }) {
  if (!status) return null;

  const key = String(status).toLowerCase();
  const config = STATUS_LABELS[key] ?? { label: status, variant: "outline" as const };

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
}

export function AdminFeatureRequestPriorityBadge({ priority }: { priority?: AdminFeatureRequestPriority }) {
  if (!priority) return null;

  const key = String(priority).toLowerCase();
  const config = PRIORITY_LABELS[key] ?? { label: priority, variant: "outline" as const };

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
}
