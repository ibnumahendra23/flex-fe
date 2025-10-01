import { Badge } from "@/components/ui/badge";
import { mapSubscriptionStatus, StripeStatus } from "@/zustand/types/subscriptionT";

export default function SubscriptionBadgeStatus({ status }: { status?: StripeStatus }) {
  if (!status) return null;

  const { label, variant } = mapSubscriptionStatus[status];

  return (
    <Badge variant={variant} className="capitalize">
      {label}
    </Badge>
  );
}
