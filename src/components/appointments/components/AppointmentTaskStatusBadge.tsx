
import { Badge } from "@/components/ui/badge";
import { AppointmentTaskStatus, appointmentTaskStatusMap } from "@/zustand/types/appointmentT";
export default function AppointmentTaskStatusBadge({ status }: { status?: AppointmentTaskStatus }) {
    if (!status) return null;

    const { label, variant } = appointmentTaskStatusMap[status];
    return (
        <Badge variant={variant} className="capitalize">
            {label}
        </Badge>
    );
}
