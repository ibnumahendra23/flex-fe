
import { Badge } from "@/components/ui/badge";
import { AppointmentStatus, appointmentStatusMap } from "@/zustand/types/appointmentT";
export default function AppointmentStatusBadge({ status }: { status?: AppointmentStatus }) {
    if (!status) return null;

    const { label, variant } = appointmentStatusMap[status];
    return (
        <Badge variant={variant} className="capitalize">
            {label}
        </Badge>
    );
}
