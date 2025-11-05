
import React, { useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";
import { CalendarCheck } from "lucide-react";
import { UpcomingAppointmentOverviewRes } from "@/zustand/types/overviewT";

interface UpcomingAppointmentsProps {
  appointments?: UpcomingAppointmentOverviewRes;
  isLoading?: boolean;
  isError?: boolean;
}

type FlattenedAppointment = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  title: string;
  description: string;
  teamName: string;
};

const formatTime = (time?: string | null) => {
  if (!time) return "";
  const segments = time.split(":");
  return segments.length >= 2 ? `${segments[0]}:${segments[1]}` : time;
};

const toDate = (date: string, time?: string) => {
  if (!date) return undefined;
  const isoInput = time ? `${date}T${time}` : date;
  const parsed = parseISO(isoInput);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

export const UpcomingAppointments: React.FC<UpcomingAppointmentsProps> = ({
  appointments,
  isLoading,
  isError,
}) => {
  const flattenedAppointments = useMemo<FlattenedAppointment[]>(() => {
    if (!appointments || appointments.length === 0) return [];

    const collected: FlattenedAppointment[] = [];

    appointments.forEach((entry) => {
      const teamName = entry.team?.name ?? entry.team_name ?? "Onbekend team";
      entry.slot_date?.forEach((slot) => {
        slot.slot_times?.forEach((slotTime) => {
          const startTime = slotTime?.time?.start_time ?? "";
          const endTime = slotTime?.time?.end_time ?? "";
          const appointmentList = slotTime?.appointments;
          const normalizedAppointments = Array.isArray(appointmentList)
            ? appointmentList
            : appointmentList
            ? [appointmentList]
            : [];

          normalizedAppointments.forEach((appointmentItem) => {
            collected.push({
              id: appointmentItem.id,
              date: slot.date,
              startTime,
              endTime,
              title: appointmentItem.title,
              description: appointmentItem.description,
              teamName,
            });
          });
        });
      });
    });

    return collected
      .filter((item) => item.date)
      .sort((a, b) => {
        const dateA = toDate(a.date, a.startTime);
        const dateB = toDate(b.date, b.startTime);
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        return dateA.getTime() - dateB.getTime();
      });
  }, [appointments]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <p className="text-muted-foreground py-4 text-center">
          Gegevens laden...
        </p>
      );
    }

    if (isError) {
      return (
        <p className="text-muted-foreground py-4 text-center">
          Er is iets misgegaan bij het ophalen van afspraken.
        </p>
      );
    }

    if (flattenedAppointments.length === 0) {
      return (
        <p className="text-muted-foreground py-4 text-center">
          Geen aankomende afspraken gevonden.
        </p>
      );
    }

    return (
      <div className="space-y-3">
        {flattenedAppointments.map((appointment) => {
          const parsedDate = toDate(appointment.date);
          const formattedMonth = parsedDate
            ? format(parsedDate, "MMM", { locale: nl })
            : "";
          const formattedDay = parsedDate
            ? format(parsedDate, "dd")
            : "";

          return (
            <div
              key={`${appointment.id}-${appointment.date}-${appointment.startTime}`}
              className="flex items-start border-b border-border pb-3 last:border-0 last:pb-0"
            >
              <div className="mr-4 mt-1 flex flex-col items-center">
                <span className="text-xs font-medium text-muted-foreground">
                  {formattedMonth}
                </span>
                <span className="text-xl font-bold">{formattedDay}</span>
              </div>
              <div className="flex-1">
                <h4 className="font-medium">{appointment.title}</h4>
                <p className="mb-1 text-sm text-muted-foreground">
                  {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                  {appointment.teamName ? ` | ${appointment.teamName}` : ""}
                </p>
                {appointment.description && (
                  <p className="text-sm">{appointment.description}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Aankomende Afspraken</CardTitle>
          <CardDescription>Geplande afspraken voor de komende week</CardDescription>
        </div>
        <CalendarCheck className="h-5 w-5 text-roof-500" />
      </CardHeader>
      <CardContent>{renderContent()}</CardContent>
    </Card>
  );
};
