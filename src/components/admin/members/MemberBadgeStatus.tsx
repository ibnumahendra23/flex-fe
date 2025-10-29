import { Badge } from "@/components/ui/badge";
import { AdminMemberStatus, mapMemberStatus } from "@/zustand/types/adminMemberT";

export default function MemberBadgeStatus({ status }: { status?: AdminMemberStatus }) {
  if (!status) return null;

  const { label, variant } = mapMemberStatus[status];

  return (
    <Badge variant={variant} className="capitalize">
      {label}
    </Badge>
  );
}
