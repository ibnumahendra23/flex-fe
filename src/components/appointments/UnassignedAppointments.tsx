
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, MapPin, User, Calendar, GripVertical, NotepadText, AlignJustify, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { UnclassifiedAppointmentRes } from "@/zustand/types/appointmentT";
import { formatAddressToString } from "@/utils/format";
import AppointmentStatusBadge from "./components/AppointmentStatusBadge";
import AppointmentTypeBadge from "./components/AppointmentTypeBadge";

interface UnassignedAppointmentsProps {
  date: string;
  appointments: UnclassifiedAppointmentRes[];
  onDragStart: (e: React.DragEvent, appointment: UnclassifiedAppointmentRes) => void;
  onDrop?: (e: React.DragEvent) => void;
}


export const UnassignedAppointments: React.FC<UnassignedAppointmentsProps> = ({
  date,
  appointments,
  onDragStart,
  onDrop
}) => {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  return (
    <Card
      className="border-dashed border-orange-300 bg-orange-50"
      onDragOver={handleDragOver}
      onDrop={onDrop}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="h-5 w-5 text-orange-500" />
          Niet toegewezen afspraken
          <Badge variant="outline" className="ml-2">
            {appointments.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3">
        {appointments.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <p>Alle afspraken zijn toegewezen aan teams</p>
          </div>
        ) : (
          <div className="space-y-2">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="p-4 bg-white rounded-xl border border-orange-200 shadow-sm hover:shadow-md transition-shadow space-y-3"
                draggable
                onDragStart={(e) => onDragStart(e, appointment)}
              >
                <div className="flex items-start gap-2">
                  <GripVertical className="h-3.5 w-3.5 text-muted-foreground mt-1 flex-shrink-0 cursor-move" />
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
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
