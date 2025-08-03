// Appointments.tsx

import { Layout } from "@/components/layout/Layout";
import { Appointment, WorkEnvironment } from "@/types";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppointmentsHeader } from "@/components/appointments/components/AppointmentsHeader";
import { AppointmentsTabs } from "@/components/appointments/components/AppointmentsTabs";
import { useEffect, useState } from "react";
import { AppointmentParams, AppointmentRes, AppointmentScheduleSettingsRes, AppointmentTeamDetailsRes, AppointmentWorkEnvironmentRes } from "@/zustand/types/appointmentT";
import { useGetMyAgendaSettings, useGetMyTeams } from "@/zustand/hooks/useSetting";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { TeamRes } from "@/zustand/types/teamT";
// import { useGetAppointments } from "@/zustand/hooks/useAppointment";
import { AgendaSettingRes } from "@/zustand/types/agendaT";

const mockTeams: AppointmentTeamDetailsRes[] = [{
  id: "team1",
  name: "A Team",
  type: "sales",
  environmentId: "1",
  color: "blue",
  members: ["user1", "user2"]
},
{
  id: "team2",
  name: "B Team",
  type: "installation",
  environmentId: "2",
  color: "green",
  members: ["user3", "user4"]
}];

const mockSchedule: AppointmentScheduleSettingsRes = {
  salesMorningSlots: 9,
  salesAfternoonSlots: 2,
  salesEveningSlots: 3,
  installationMorningSlots: 4,
  installationAfternoonSlots: 5,
  installationEveningSlots: 6,
  defaultJobDuration: "00:30"
}

const mockEnvironments: AppointmentWorkEnvironmentRes[] = [
  { id: "1", name: "Office", region: "Europe", color: "blue" },
  { id: "2", name: "Remote", region: "Global", color: "green" },
  { id: "3", name: "Warehouse", region: "North America", color: "red" }
];



const Appointments = () => {
  const [teamsParams, setTeamsParams] = useState<ParamGlobal>(defaultParams);
  const [appointmentsParams, setAppointmentsParams] = useState<AppointmentParams>({
    search: "",
    filters: {
      date: ["", ""]
    },
    type: "all"
  });
  const [agendaParams, setAgendaParams] = useState<ParamGlobal>(defaultParams);

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [appointments, setAppointments] = useState<AppointmentRes[]>([]);
  const [teams, setTeams] = useState<TeamRes[]>([]);
  const [scheduleSettings, setScheduleSettings] = useState<AgendaSettingRes[]>([]);
  const [unavailableDates, setUnavailableDates] = useState<Record<string, string[]
  >>({
    // team1: ["2025-07-29", "2025-07-28"],
  });


  console.log(scheduleSettings);


  const getTeamsZ = useGetMyTeams(teamsParams);
  // const getAppointmentsZ = useGetAppointments(appointmentsParams);
  const getAgendaZ = useGetMyAgendaSettings(agendaParams);

  // Fetch appointments and teams when component mounts
  useEffect(() => {
    if (getTeamsZ.isSuccess) {
      setTeams(getTeamsZ.data.result.data);
    }
  }, [getTeamsZ.isSuccess, getTeamsZ.data]);

  // Fetch appointments when teams are loaded
  // useEffect(() => {
  //   if (getAppointmentsZ.isSuccess) {
  //     setAppointments(getAppointmentsZ.data.result);
  //   }
  // }, [getAppointmentsZ.isSuccess, getAppointmentsZ.data]);

  // Fetch agenda settings when component mounts
  useEffect(() => {
    if (getAgendaZ.isSuccess) {
      setScheduleSettings(getAgendaZ.data.result.data);
      // setUnavailableDates(getAgendaZ.data.result.data.unavailableDates || {});
    }
  }, [getAgendaZ.isSuccess, getAgendaZ.data]);



  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
  };

  const handleNewAppointment = () => {

  };

  const handleTeamUpdate = (updatedTeam: TeamRes) => {

  };

  const handleUnavailableDateAdd = (teamId: string, date: string) => {

  };

  const handleUnavailableDateRemove = (teamId: string, date: string) => {

  };

  const handleTeamDelete = (teamId: string) => {


  };

  const handleTeamNameEdit = (team: TeamRes) => {

  };

  const handleAppointmentAssign = (appointmentId: string, teamId: string) => {

  };

  const handleSettingsOpen = () => {

  };


  return (
    <Layout>
      <TooltipProvider>
        <div className="px-[24px] py-6 space-y-6">
          <AppointmentsHeader
            onNewAppointment={handleNewAppointment}
            onSettingsOpen={handleSettingsOpen}
            teams={[]}
          />

          <AppointmentsTabs
            activeTab="planning"
            setActiveTab={() => { }}
            selectedDate={selectedDate}
            appointments={appointments}
            teams={teams}
            environments={mockEnvironments}
            scheduleSettings={scheduleSettings}
            unavailableDates={unavailableDates}
            onDateSelect={handleDateSelect}
            onTeamUpdate={handleTeamUpdate}
            onUnavailableDateAdd={handleUnavailableDateAdd}
            onUnavailableDateRemove={handleUnavailableDateRemove}
            onAppointmentAssign={handleAppointmentAssign}
          />
        </div>
      </TooltipProvider>
    </Layout>
  );
};

export default Appointments;
