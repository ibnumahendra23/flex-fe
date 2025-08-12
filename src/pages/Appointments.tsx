// Appointments.tsx

import { Layout } from "@/components/layout/Layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppointmentsHeader } from "@/components/appointments/components/AppointmentsHeader";
import { AppointmentsTabs } from "@/components/appointments/components/AppointmentsTabs";
import { useEffect, useState } from "react";
import { AppointmentParams, AppointmentRawSlot, AppointmentReq, AppointmentScheduleSettingsRes, appointmentStatusMap, AppointmentTeamDetailsRes, AppointmentWorkEnvironmentRes } from "@/zustand/types/appointmentT";
import { useGetMyAgendaSettings, useGetMyTeams } from "@/zustand/hooks/useSetting";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { TeamRes } from "@/zustand/types/teamT";
// import { useGetAppointments } from "@/zustand/hooks/useAppointment";
import { AgendaSettingRes } from "@/zustand/types/agendaT";
import { useCreateAppointment, useGetAppointmentsExecutive, useGetAppointmentsSales } from "@/zustand/hooks/useAppointment";
import {
  format,
  addDays,
  startOfWeek,
} from "date-fns";
import { useIsMobile } from "@/hooks/use-mobile";
import { useNavigate } from "react-router-dom";
import { appendAddress, appendIfExists } from "@/utils/dataTransform";
import { FormProvider, useForm } from "react-hook-form";
import { formatDateToPayload } from "@/utils/format";
import { AppointmentActions } from "@/components/appointments/components/AppointmentActions";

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

const defaultAppointmentData: AppointmentReq = {
  leads: "",
  dates: [
    {
      date: "",
      // time: "",
      company_agenda_id: null,
      company_team_id: null,
    }
  ],
  title: "",
  description: "",
  status: Object.keys(appointmentStatusMap)[0] as keyof typeof appointmentStatusMap,
  appointment_type: "quotation",
  address: {
    street: "",
    postal_code: "",
    house_number: "",
    house_number_addition: undefined,
    city: "",
    province: ""
  }
}

const Appointments = () => {
  // const [searchLocation, setSearchLocation] = useState("");
  // const [editingTeam, setEditingTeam] = useState<TeamRes | null>(null);
  const methods = useForm<AppointmentReq>({
    defaultValues: defaultAppointmentData,
  });

  const defaultRange = [
    startOfWeek(new Date(), { weekStartsOn: 1 }),
    addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), 6)
  ]

  // const daysToShow = 7;
  const isMobile = useIsMobile();
  const [dateOffset, setDateOffset] = useState(0);
  const [appointmentsSales, setAppointmentsSales] = useState<AppointmentRawSlot[]>([]);
  const [appointmentsExecutive, setAppointmentsExecutive] = useState<AppointmentRawSlot[]>([]);
  const [teams, setTeams] = useState<TeamRes[]>([]);
  const [scheduleSettings, setScheduleSettings] = useState<AgendaSettingRes[]>([]);
  const [unavailableDates, setUnavailableDates] = useState<Record<string, string[]
  >>({
    // team1: ["2025-07-29", "2025-07-28"],
  });

  const [selectedDate, setSelectedDate] = useState<[Date | null, Date | null]>([
    defaultRange[0],
    defaultRange[1]
  ]);
  const [teamsParams, setTeamsParams] = useState<ParamGlobal>(defaultParams);
  const [agendaParams, setAgendaParams] = useState<ParamGlobal>(defaultParams);
  const [appointmentsParams, setAppointmentsParams] = useState<AppointmentParams>({
    search: "",
    filters: {
      date: [
        selectedDate[0] ? format(selectedDate[0], 'yyyy-MM-dd') : "",
        selectedDate[1] ? format(selectedDate[1], 'yyyy-MM-dd') : ""
      ],
    },
    type: "",
    page: 1,
    per_page: 99,
  });

  const [isDialogCreateOpen, setIsDialogCreateOpen] = useState(false);

  const getTeamsZ = useGetMyTeams(teamsParams);
  const getAppointmentsSalesZ = useGetAppointmentsSales({ ...appointmentsParams, type: "sales" });
  const getAppointmentExecutiveZ = useGetAppointmentsExecutive({ ...appointmentsParams, type: "executive" });
  const getAgendaZ = useGetMyAgendaSettings(agendaParams);
  const createAppointmentZ = useCreateAppointment();


  // Fetch appointments and teams when component mounts
  useEffect(() => {
    if (getTeamsZ.isSuccess) {
      setTeams(getTeamsZ.data.result.data);
    }
  }, [getTeamsZ.isSuccess, getTeamsZ.data]);

  // Fetch appointments when teams are loaded
  useEffect(() => {
    if (getAppointmentsSalesZ.isSuccess && getAppointmentsSalesZ.data?.result?.length > 0) {
      console.log(getAppointmentsSalesZ.data);
      setAppointmentsSales(getAppointmentsSalesZ.data.result);
    }
  }, [getAppointmentsSalesZ.isSuccess, getAppointmentsSalesZ.data]);

  useEffect(() => {
    if (getAppointmentExecutiveZ.isSuccess && getAppointmentExecutiveZ.data?.result?.length > 0) {
      console.log(getAppointmentExecutiveZ.data);

      setAppointmentsExecutive(getAppointmentExecutiveZ.data.result);
    }
  }, [getAppointmentExecutiveZ.isSuccess, getAppointmentExecutiveZ.data]);

  // Fetch agenda settings when component mounts
  useEffect(() => {
    if (getAgendaZ.isSuccess) {
      setScheduleSettings(getAgendaZ.data.result.data);
    }
  }, [getAgendaZ.isSuccess, getAgendaZ.data]);

  const handleTeamNameEdit = (team: TeamRes) => {

  };

  // Ambil range tanggal dari selectedDate (start dan end)
  const dates = (() => {
    const [start, end] = selectedDate;
    if (!start || !end) return [];
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return Array.from({ length: days }, (_, i) => format(addDays(start, i), 'yyyy-MM-dd'));
  })();


  const handlePreviousDays = () => {
    setSelectedDate(prev => {
      const newStart = addDays(prev[0]!, -7);
      const newEnd = addDays(prev[1]!, -7);
      return [newStart, newEnd];
    });

    setAppointmentsParams(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        date: [
          format(new Date(new Date().setDate(new Date().getDate() - 7)), 'yyyy-MM-dd'),
          format(new Date(new Date().setDate(new Date().getDate() + 6)), 'yyyy-MM-dd')
        ]
      }
    }));
  };

  const handleNextDays = () => {
    setSelectedDate(prev => {
      const newStart = addDays(prev[0]!, 7);
      const newEnd = addDays(prev[1]!, 7);
      return [newStart, newEnd];
    });

    setAppointmentsParams(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        date: [
          format(new Date(new Date().setDate(new Date().getDate() + 7)), 'yyyy-MM-dd'),
          format(new Date(new Date().setDate(new Date().getDate() + 13)), 'yyyy-MM-dd')
        ]
      }
    }));

  };

  // const handleTeamNameEdit = (team: TeamRes) => {
  //   setEditingTeam(team);
  // };

  const handleDateSelect = (range: [Date | null, Date | null]) => {
    setSelectedDate(range);

    if (range[1]) {
      setAppointmentsParams(prev => ({
        ...prev,
        filters: {
          ...prev.filters,
          date: range.map(date => date ? format(date, 'yyyy-MM-dd') : null) as [string, string]
        }
      }));
    }
  };

  const handleSearch = (value: string) => {
    setAppointmentsParams(prev => ({
      ...prev,
      search: value
    }));
  };

  const handleCreate = async (data: AppointmentReq) => {
    const formData = new FormData();

    appendIfExists(formData, "title", data.title);
    appendIfExists(formData, "description", data.description);
    appendIfExists(formData, "status", data.status);
    appendIfExists(formData, "appointment_type", data.appointment_type);
    appendIfExists(formData, "leads[]", typeof data.leads === "string" ? data.leads : data.leads.value);
    // appendLeads(formData, data.leads);

    appendAddress(formData, data.address);

    data?.dates?.forEach((date, index) => {
      appendIfExists(formData, `dates[${index}][date]`, formatDateToPayload(date.date));
      appendIfExists(formData, `dates[${index}][company_agenda_id]`, date.company_agenda_id || "");
    });

    try {
      await createAppointmentZ.mutateAsync(formData);
      setIsDialogCreateOpen(false);
      methods.reset(defaultAppointmentData);
    } catch (error) {
      console.error("Failed to create appointment:", error);
    }
  };


  const navigate = useNavigate();
  const onDateClick = (date: string) => {
    navigate(`/appointments/${date}`, {
      state: {
        date,
        appointmentsParams,
        teams,
        scheduleSettings,
        unavailableDates,
      },
    });
  }


  const handleSettingsClick = () => {
    navigate("/settings#appointments");
  };

  return (
    <Layout>
      <TooltipProvider>
        <div className="px-[24px] py-6 space-y-6">
          <AppointmentsHeader
            teams={[]}
            handleSettingsClick={handleSettingsClick}
            handleOpenCreateDialog={setIsDialogCreateOpen}
          />

          <AppointmentsTabs
            activeTab="planning"
            setActiveTab={() => { }}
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
            isMobile={isMobile ?? false}
            dates={dates}
            appointmentsParams={appointmentsParams}
            handleSearch={handleSearch}
            onDateClick={onDateClick}
          />

          <FormProvider {...methods}>
            <AppointmentActions
              isOpen={isDialogCreateOpen}
              onOpenChange={setIsDialogCreateOpen}
              onSubmit={handleCreate}
              isLoading={createAppointmentZ.isPending}
            />
          </FormProvider>
        </div>
      </TooltipProvider>
    </Layout>
  );
};

export default Appointments;
