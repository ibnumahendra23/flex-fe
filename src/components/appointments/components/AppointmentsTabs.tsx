// AppointmentsTabs.tsx
import React, { useState } from "react";
import { TeamAvailabilityOverview } from "../TeamAvailabilityOverview";
import { DailyAppointments } from "../DailyAppointments";
import { DailyTeamAppointments } from "../DailyTeamAppointments";
import { Appointment, TeamDetails, WorkEnvironment } from "@/types";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AppointmentParams, AppointmentRawSlot, AppointmentRes } from "@/zustand/types/appointmentT";
import { TeamRes } from "@/zustand/types/teamT";
import { AgendaSettingRes } from "@/zustand/types/agendaT";

interface AppointmentsTabsProps {
  activeTab: string;
  setActiveTab: (value: string) => void;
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

export const AppointmentsTabs: React.FC<AppointmentsTabsProps> = ({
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
  onDateClick
}) => {

  // if (showTeamDailyView) {
  //   return (
  //     <div className="space-y-6">
  //       <DailyTeamAppointments
  //         date={selectedDate}
  //         appointments={appointments.filter(app => app.date === selectedDate)}
  //         teams={teams}
  //         onBackToOverview={handleBackToOverview}
  //         onAppointmentAssign={handleAppointmentAssign}
  //       />
  //     </div>
  //   );
  // }

  // if (showDailyView) {
  //   return (
  //     <div className="space-y-6">
  //       <div className="flex items-center gap-4">
  //         <Button 
  //           variant="ghost" 
  //           className="gap-2"
  //           onClick={handleBackToOverview}
  //         >
  //           <ChevronLeft className="h-4 w-4" />
  //           Terug naar planning
  //         </Button>
  //       </div>
  //       <DailyAppointments
  //         date={selectedDate}
  //         appointments={appointments.filter(app => app.date === selectedDate)}
  //       />
  //     </div>
  //   );
  // }

  return (
    <div className="space-y-6">
      <TeamAvailabilityOverview
        selectedDate={selectedDate}
        appointmentsSales={appointmentsSales}
        appointmentsExecutive={appointmentsExecutive}
        teams={teams}
        scheduleSettings={scheduleSettings}
        unavailableDates={unavailableDates}
        handlePreviousDays={handlePreviousDays}
        handleNextDays={handleNextDays}
        handleDateSelect={handleDateSelect}
        dateOffset={dateOffset}
        handleTeamNameEdit={handleTeamNameEdit}
        isMobile={isMobile}
        dates={dates}
        appointmentsParams={appointmentsParams}
        handleSearch={handleSearch}
        onDateClick={onDateClick}
      />
    </div>
  );
};
