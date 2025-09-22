import { Badge } from "@/components/ui/badge";
import { cn, formatAddressToString, formatIsoToDate } from "@/utils/format";
import { Clock, Calendar, MapPin, GroupIcon } from "lucide-react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { AppointmentBySlot, appointmentStatusMap } from "@/zustand/types/appointmentT";
import { TeamRes } from "@/zustand/types/teamT";

interface AvailabilityCellProps {
  date: string;
  team: TeamRes;
  timeSlot: {
    label: string;
    start: number;
    end: number;
  };
  mappedAppointments: AppointmentBySlot[];

  maxSlots: number;
  searchTerm?: string;
  isMobile?: boolean;
}

export const AvailabilityCell = ({
  date,
  team,
  timeSlot,
  mappedAppointments,
  maxSlots,
  searchTerm,
  isMobile,
}: AvailabilityCellProps) => {
  const dateAppointments = mappedAppointments.find(
    (item) =>
      item.team_id === team.id &&
      item.date === date &&
      item.start_hour === timeSlot.start &&
      item.end_hour === timeSlot.end
  )?.appointments ?? [];

  const slotDetails = mappedAppointments.find(
    (item) =>
      item.team_id === team.id &&
      item.date === date &&
      item.start_hour === timeSlot.start &&
      item.end_hour === timeSlot.end
  );

  const count = dateAppointments.length;
  const available = maxSlots - count;
  const isFullyBooked = available <= 0;

  const normalizedSearch = searchTerm?.trim().toLowerCase();

  const hasMatch = normalizedSearch
    ? (() => {
      if (team.name?.toLowerCase().includes(normalizedSearch)) {
        return true;
      }

      return dateAppointments.some((app) => {
        const titleMatch = app.title
          .toLowerCase()
          .includes(normalizedSearch);

        const descriptionMatch = app.description
          ?.toLowerCase()
          .includes(normalizedSearch);

        const addressString = formatAddressToString(app.address || undefined) || "";
        const addressMatch = addressString
          .toLowerCase()
          .includes(normalizedSearch);

        return titleMatch || descriptionMatch || addressMatch;
      });
    })()
    : false;

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <div className="relative">
          <Badge
            variant="outline"
            className={cn(
              "w-full justify-between gap-0.5 md:gap-1 cursor-pointer transition-colors text-[10px] md:text-sm px-1 py-0.5 md:px-3 md:py-1.5",
              isFullyBooked ? "border-green-700" : "border-blue-500",
              hasMatch && "border-green-500 bg-green-50",
              "hover:border-opacity-80"
            )}
          >
            <span className="flex items-center gap-0.5 md:gap-1.5">
              <Clock className="h-2.5 w-2.5 md:h-3.5 md:w-3.5" />
              <span>{isMobile ? `${timeSlot.start}u` : `${timeSlot.start}:00`}</span>
            </span>
            <span className="font-medium">{count}/{maxSlots}</span>
          </Badge>
        </div>
      </HoverCardTrigger>
      <HoverCardContent className="w-72 p-3" align="start">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[12px] font-medium">
                {formatIsoToDate(date)}
              </p>
            </div>
            <div className="flex items-center gap-1 text-[12px] text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>{timeSlot.start}:00 - {timeSlot.end}:00</span>
            </div>
          </div>

          {dateAppointments.length > 0 ? (
            <div className="space-y-2">
              {dateAppointments.map((app, idx) => {
                const slot = slotDetails;

                return (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-sm border-l-2 border-primary pl-2"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{app.title}</p>
                        <Badge variant="secondary" className="text-xs">
                          {appointmentStatusMap[app.status]?.label ?? app.status}
                        </Badge>
                      </div>

                      {app.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {app.description}
                        </p>
                      )}

                      {slot && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span className="w-fit">
                            {slot.start_time} - {slot.end_time} {isMobile ? "u" : ""}
                          </span>
                        </div>
                      )}

                      {app.address && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span className="w-fit">{formatAddressToString(app.address)}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <GroupIcon className="h-3 w-3" />
                        <span className="font-medium w-fit">{team.name}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Geen afspraken gepland
            </p>
          )}

          <p
            className={cn(
              "text-sm font-medium border-t pt-2",
              isFullyBooked ? "text-destructive" : "text-primary"
            )}
          >
            {isFullyBooked
              ? "Volledig volgeboekt"
              : `${available} ${available === 1 ? "plek" : "plekken"} beschikbaar`}
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};
