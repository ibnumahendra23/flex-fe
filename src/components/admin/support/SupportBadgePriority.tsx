import { Badge } from "@/components/ui/badge";
import { AdminSupportPriority, mapAdminSupportPriorities } from "@/zustand/types/adminSupportT";

export default function SupportBadgePriority({ priority }: { priority?: AdminSupportPriority }) {
    if (!priority) return null;

    const { label, variant } = mapAdminSupportPriorities[priority];

    return (
        <Badge variant={variant} className="capitalize">
            {label}
        </Badge>
    );
}
