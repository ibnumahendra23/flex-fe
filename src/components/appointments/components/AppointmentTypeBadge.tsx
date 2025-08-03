
import { Badge } from "@/components/ui/badge";
import { AppointmentType, appointmentTypeMap } from "@/zustand/types/appointmentT";
export default function AppointmentTypeBadge({ status }: { status?: AppointmentType }) {
    if (!status) return null;

    const { label, variant } = appointmentTypeMap[status];
    return (
        <Badge variant={variant} className="capitalize !rounded-[4px]">
            {label}
        </Badge>
    );
}
