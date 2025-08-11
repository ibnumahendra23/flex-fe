
import { Users, Building2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "../ui/date-range-picker";
import { GenericTeamSection } from "./components/GenericTeamSection";
import { TeamRes } from "@/zustand/types/teamT";
import { AppointmentParams, AppointmentRawSlot } from "@/zustand/types/appointmentT";
import { AgendaSettingRes } from "@/zustand/types/agendaT";

interface TeamAvailabilityOverviewProps {
  teams: TeamRes[];
  appointmentsSales: AppointmentRawSlot[];
  appointmentsExecutive: AppointmentRawSlot[];
  scheduleSettings: AgendaSettingRes[];
  unavailableDates: Record<string, string[]>;
  handlePreviousDays: () => void;
  handleNextDays: () => void;
  handleDateSelect: (date: [Date | null, Date | null]) => void;
  selectedDate: [Date | null, Date | null];
  dateOffset: number;
  handleTeamNameEdit: (team: TeamRes) => void;
  isMobile: boolean;
  dates: string[];
  appointmentsParams: AppointmentParams;
  handleSearch: (value: string) => void;
  onDateClick: (date: string) => void;
}

export const TeamAvailabilityOverview = ({
  selectedDate,
  appointmentsSales,
  appointmentsExecutive,
  teams,
  scheduleSettings,
  unavailableDates,
  handlePreviousDays,
  handleNextDays,
  handleDateSelect,
  dateOffset,
  handleTeamNameEdit,
  isMobile,
  dates,
  appointmentsParams,
  handleSearch,
  onDateClick = () => { },
}: TeamAvailabilityOverviewProps) => {

  const salesTeams = teams.filter(team => team.type === "sales");
  const installationTeams = teams.filter(team => team.type === "executive");

  const teamSections = [
    {
      title: "Verkoopteams",
      icon: <Users className="h-5 w-5 text-primary" />,
      teams: salesTeams,
    },
    {
      title: "Uitvoerende Teams",
      icon: <Building2 className="h-5 w-5 text-primary" />,
      teams: installationTeams,
    },
  ];


  const sharedProps = {
    dates,
    appointmentsSales,
    appointmentsExecutive,
    scheduleSettings,
    unavailableDates,
    onTeamNameEdit: handleTeamNameEdit,
    isMobile,
    onDateClick,
    searchLocation: appointmentsParams.search || "",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Zoek op plaatsnaam..."
            value={appointmentsParams.search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePreviousDays}
              disabled={dateOffset === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <DateRangePicker
              value={selectedDate}
              onChange={handleDateSelect}
            />

            <Button
              variant="outline"
              size="icon"
              onClick={handleNextDays}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="overflow-auto pb-4">
        {teamSections.map((section, index) => (
          <div key={index} className={index > 0 ? "mt-6 min-w-[700px]" : "min-w-[700px]"}>
            <GenericTeamSection
              title={section.title}
              icon={section.icon}
              teams={section.teams}
              {...sharedProps}
            />
          </div>
        ))}
      </div>
    </div>
  );
};