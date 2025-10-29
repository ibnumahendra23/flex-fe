import { Badge } from "@/components/ui/badge";
import { AdminSupportStatus, mapAdminSupportStatus } from "@/zustand/types/adminSupportT";

export default function SupportBadgeStatus({ status }: { status?: AdminSupportStatus }) {
    if (!status) return null;

    const { label, variant } = mapAdminSupportStatus[status];

    return (
        <Badge variant={variant} className="capitalize">
            {label}
        </Badge>
    );
}
