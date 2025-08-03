
import React from "react";
import { Appointment } from "@/types";
import { Clock, MapPin, User, GripVertical, Info, FileText } from "lucide-react";
import { cn, formatAddressToString } from "@/utils/format";
import { Badge } from "@/components/ui/badge";
import { mockLeads } from "@/data/mockData";
import { AssignedAppointmentRes, UnclassifiedAppointmentRes } from "@/zustand/types/appointmentT";
import AppointmentTypeBadge from "./AppointmentTypeBadge";
import AppointmentStatusBadge from "./AppointmentStatusBadge";

interface TeamAppointmentListProps {
  assignedAppointments: AssignedAppointmentRes[];
  onDragStart?: (e: React.DragEvent, appointment: UnclassifiedAppointmentRes) => void;
}

const appointmentTypeLabels = {
  quote_request: "Offerte aanvraag",
  warranty: "Garantie",
  new_assignment: "Nieuwe opdracht",
  extra_assignment: "Extra opdracht",
  scheduled: "Ingepland",
  completed: "Afgerond",
  canceled: "Geannuleerd",
  rescheduled: "Verzet",
};

export const TeamAppointmentList: React.FC<TeamAppointmentListProps> = ({
  assignedAppointments,
  onDragStart
}) => {

  return (
    <div className="space-y-2">
      {assignedAppointments.map((appointment) => {
        return (
          <div
            key={appointment.id}
            className={cn(
              "p-2 rounded-lg border shadow-sm",
              appointment.team?.type === "sales"
                ? "bg-blue-50 border-blue-200"
                : "bg-green-50 border-green-200",
              onDragStart ? "cursor-move hover:shadow-md transition-shadow" : ""
            )}
            draggable={!!onDragStart}
            onDragStart={(e) => onDragStart && onDragStart(e, appointment)}
          >
            <div className="flex items-start gap-2">
              {onDragStart && (
                <GripVertical className="h-3.5 w-3.5 text-muted-foreground mt-1 flex-shrink-0 cursor-move" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-0.5">
                  <p className="font-medium text-sm truncate">{appointment.title}</p>
                </div>

                {appointment.description && (
                  <div className="flex items-start gap-1 mb-4 text-xs text-muted-foreground">
                    <FileText className="h-3 w-fit mt-0.5 flex-shrink-0" />
                    <p className="line-clamp-2">{appointment.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-fit" />
                    <span className="truncate w-full">{appointment.time.start_time} - {appointment.time.end_time}</span>
                  </div>

                  {appointment.lead && appointment.lead.length > 0 && (
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-fit" />
                      <span className="truncate w-full">{appointment.lead.map(lead => lead.name).join(", ")}</span>
                    </div>
                  )}

                  {appointment.address && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-fit" />
                      <span className="truncate w-full">{formatAddressToString(appointment.address)}</span>
                    </div>
                  )}

                </div>
                <div className="flex items-center justify-between gap-2 !mt-5">
                  <AppointmentTypeBadge
                    status={appointment.appointment_type || "installation"}
                  />
                  <AppointmentStatusBadge
                    status={appointment.status || "scheduled"}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
