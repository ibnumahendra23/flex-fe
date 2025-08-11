
import { Card, CardContent } from "@/components/ui/card";
import { isToday, parseISO } from "date-fns";
import { DateHeader } from "./DateHeader";
import { AvailabilityCell } from "./AvailabilityCell";
import { Button } from "@/components/ui/button";
import { AlertOctagon } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { TeamRes } from "@/zustand/types/teamT";
import { AppointmentRes, AppointmentRawSlot } from "@/zustand/types/appointmentT";
import { AgendaSettingRes } from "@/zustand/types/agendaT";
import { mapAppointmentsFromBackend } from "@/utils/appointmentUtlis";

interface TeamSectionProps {
    title: string;
    icon: React.ReactNode;
    teams: TeamRes[];
    dates: string[];
    appointmentsSales: AppointmentRawSlot[];
    appointmentsExecutive: AppointmentRawSlot[];
    scheduleSettings: AgendaSettingRes[];
    searchLocation: string;
    unavailableDates: Record<string, string[]>;
    onTeamNameEdit: (team: TeamRes) => void;
    onDateClick: (date: string) => void;
    isMobile: boolean;
}

export const GenericTeamSection = ({
    title,
    icon,
    teams,
    dates,
    appointmentsSales,
    appointmentsExecutive,
    scheduleSettings,
    searchLocation,
    unavailableDates = {},
    onTeamNameEdit,
    onDateClick,
    isMobile,
}: TeamSectionProps) => {
    const getMaxSlots = (teamType: string, timeSlotLabel: string) => {
        const setting = scheduleSettings.find((s) => s.title === timeSlotLabel);
        if (!setting) return 0;
        return teamType === "sales"
            ? setting.sales_appointment
            : setting.executor_appointment;
    };

    const isTeamUnavailableOnDate = (teamId: string, date: string) => {
        return unavailableDates[teamId]?.includes(date);
    };

    const timeSlots = scheduleSettings.map((s) => ({
        label: s.title,
        start: parseInt(s.start_time.split(":")[0]),
        end: parseInt(s.end_time.split(":")[0]),
        maxSlots: s.sales_appointment,
    }));

    const getDateStatistics = (date: string) => {
        let totalScheduled = 0;
        let totalCapacity = 0;

        teams.forEach((team) => {
            if (!isTeamUnavailableOnDate(team.id, date)) {
                timeSlots.forEach((slot) => {
                    const max = getMaxSlots(team.type, slot.label);
                    totalCapacity += max;

                    const matchingSlot = mappedAppointments.find(
                        (item) =>
                            item.team_id === team.id &&
                            item.date === date &&
                            item.start_hour === slot.start &&
                            item.end_hour === slot.end
                    );

                    totalScheduled += matchingSlot?.appointments.length ?? 0;
                });
            }
        });

        return {
            scheduled: totalScheduled,
            capacity: totalCapacity,
            available: totalCapacity - totalScheduled,
        };
    };

    const mappedAppointmentsSales = mapAppointmentsFromBackend(appointmentsSales);
    const mappedAppointmentsExecutive = mapAppointmentsFromBackend(appointmentsExecutive);

    const mappedAppointments = [...mappedAppointmentsSales, ...mappedAppointmentsExecutive];

    return (
        <Card className="overflow-hidden">
            <div className="bg-muted/50 p-4 rounded-t-lg border-b flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {icon}
                    <h2 className="text-lg font-semibold">{title}</h2>
                </div>
            </div>
            <CardContent className="p-0 md:p-4">
                <div className="rounded-lg border overflow-x-auto">
                    <div className="grid grid-cols-[100px,1fr] md:grid-cols-[120px,1fr] bg-muted/30 min-w-[700px]">
                        <div className="p-2 md:p-3 font-medium border-r">Team</div>
                        <div className="grid grid-cols-7">
                            {dates.map((date) => (
                                <DateHeader
                                    key={date}
                                    date={date}
                                    isToday={isToday(parseISO(date))}
                                    onDateClick={onDateClick}
                                    isMobile={isMobile}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-[100px,1fr] md:grid-cols-[120px,1fr] border-t bg-muted/5 min-w-[700px]">
                        <div className="p-2 md:p-3 flex items-center gap-1 md:gap-2 border-r">
                            <span className="text-xs md:text-sm font-medium text-muted-foreground truncate">
                                Totaal
                            </span>
                        </div>
                        <div className="grid grid-cols-7">
                            {dates.map((date) => {
                                const stats = getDateStatistics(date);
                                return (
                                    <div key={date} className="p-1 md:p-2 space-y-1 border-l">
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div className="text-center text-xs md:text-sm">
                                                    <span className="font-medium text-primary">
                                                        {stats.scheduled}/{stats.capacity}
                                                    </span>
                                                    <div className="text-xs text-muted-foreground hidden md:block">
                                                        {stats.available} beschikbaar
                                                    </div>
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <div className="text-sm">
                                                    <p>Ingepland: {stats.scheduled}</p>
                                                    <p>Capaciteit: {stats.capacity}</p>
                                                    <p>Beschikbaar: {stats.available}</p>
                                                </div>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {teams.map((team) => (
                        <div
                            key={team.id}
                            className="grid grid-cols-[100px,1fr] md:grid-cols-[120px,1fr] border-t hover:bg-muted/5 min-w-[700px]"
                        >
                            <div className="p-2 md:p-3 flex items-start md:items-center gap-1 md:gap-2 border-r">
                                <div
                                    className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full mt-1 md:mt-0"
                                    style={{ backgroundColor: team.color }}
                                />
                                <Button
                                    variant="ghost"
                                    className="h-auto px-1 md:px-2 py-0.5 text-xs md:text-sm font-medium hover:bg-transparent hover:underline truncate"
                                    onClick={() => onTeamNameEdit?.(team)}
                                >
                                    {team.name}
                                </Button>
                            </div>
                            <div className="grid grid-cols-7">
                                {dates.map((date) => (
                                    <div
                                        key={date}
                                        className="p-1 md:p-2 space-y-1 md:space-y-2 border-l relative"
                                    >
                                        {isTeamUnavailableOnDate(team.id, date) ? (
                                            <div className="flex flex-col items-center justify-center h-full py-1 md:py-3">
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <div className="flex flex-col items-center text-orange-500">
                                                            <AlertOctagon className="h-4 w-4 md:h-5 md:w-5 mb-0.5 md:mb-1" />
                                                            <span className="text-[10px] md:text-xs">
                                                                Niet beschikbaar
                                                            </span>
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Team is niet beschikbaar op deze datum</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </div>
                                        ) : (
                                            timeSlots.map((slot, idx) => (
                                                <AvailabilityCell
                                                    key={idx}
                                                    date={date}
                                                    team={team}
                                                    timeSlot={slot}
                                                    maxSlots={getMaxSlots(team.type, slot.label)}
                                                    searchLocation={searchLocation}
                                                    isMobile={isMobile}
                                                    mappedAppointments={mappedAppointments}
                                                />
                                            ))
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};