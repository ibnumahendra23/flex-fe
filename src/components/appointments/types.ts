
import { Appointment, WorkEnvironment } from "@/types";
import { AgendaSettingRes } from "@/zustand/types/agendaT";
import { AppointmentRes } from "@/zustand/types/appointmentT";
import { TeamRes } from "@/zustand/types/teamT";

export interface TeamAvailabilityOverviewProps {
  startDate: string;
  appointments: AppointmentRes[];
  teams: TeamRes[];
  environments: WorkEnvironment[];
  scheduleSettings: AgendaSettingRes[];
  unavailableDates: Record<string, string[]>;
  onTeamUpdate?: (team: TeamRes) => void;
  onUnavailableDateAdd?: (teamId: string, date: string) => void;
  onUnavailableDateRemove?: (teamId: string, date: string) => void;
  onDateClick?: (date: string) => void;
}

export interface DateHeaderProps {
  date: string;
  isToday: boolean;
  onDateClick?: (date: string) => void;
  isMobile?: boolean;
}

export interface AvailabilityCellProps {
  date: string;
  team: TeamRes;
  timeSlot: {
    label: string;
    start: number;
    end: number;
  };
  appointments: AppointmentRes[];
  maxSlots: number;
  searchLocation?: string;
  isMobile?: boolean;
}

export interface TeamSectionProps {
  title: string;
  icon: React.ReactNode;
  teams: TeamRes[];
  dates: string[];
  appointments: AppointmentRes[];
  scheduleSettings: AgendaSettingRes[];
  searchLocation?: string;
  unavailableDates?: Record<string, string[]>;
  onTeamNameEdit?: (team: TeamRes) => void;
  onDateClick?: (date: string) => void;
  isMobile?: boolean;
}

export interface InstallationTeamSectionProps {
  title: string;
  icon: React.ReactNode;
  teams: TeamRes[];
  dates: string[];
  appointments: AppointmentRes[];
  scheduleSettings: AgendaSettingRes[];
  searchLocation?: string;
  unavailableDates?: Record<string, string[]>;
  onTeamNameEdit?: (team: TeamRes) => void;
  onDateClick?: (date: string) => void;
  isMobile?: boolean;
}
