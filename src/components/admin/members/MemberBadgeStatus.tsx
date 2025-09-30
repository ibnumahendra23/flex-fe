import { Badge } from "@/components/ui/badge";
import { AdminMemberStatus, mapMemberStatus } from "@/zustand/types/adminMemberT";

export default function MemberBadgeStatus({ type }: { type?: AdminMemberStatus }) {
  if (!type) return null;

  const { label, variant } = mapMemberStatus[type];

  return (
    <Badge variant={variant} className="capitalize">
      {label}
    </Badge>
  );
}
