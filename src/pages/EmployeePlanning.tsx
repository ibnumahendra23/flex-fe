import { TeamDetails } from "@/types";
import { Layout } from "@/components/layout/Layout";
import { EmployeePlanningHeader } from "@/components/employee/planning/EmployeePlanningHeader";
import { AppointmentRes, AppointmentStatus, appointmentStatusMap, AppointmentTeamRes } from "@/zustand/types/appointmentT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { useCallback, useMemo, useState } from "react";
import { useGetAppointment, useGetAppointmentsTeam, useUpdateAppointment } from "@/zustand/hooks/useAppointment";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { Option } from "@/components/ui/react-select/select-search-async-creatable";
import { getMyTeamsService } from "@/zustand/services/settingService";
import AppointmentStatusBadge from "@/components/appointments/components/AppointmentStatusBadge";

import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";

import { CalendarPlus, DotIcon, EllipsisVerticalIcon, EyeIcon, FileText, Info, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmployeePlanningDetailDialog } from "@/components/employee/planning/EmployeePlanningDetailDialog";
import { appendIfExists } from "@/utils/dataTransform";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const teams: TeamDetails[] = [
  { id: "1", name: "Verkoop Team A", type: "sales", environmentId: "1", color: "#0EA5E9" },
  { id: "3", name: "Uitvoerende Ploeg 1", type: "installation", environmentId: "1", color: "#0EA5E9" }
];


export default function EmployeePlanningPage() {
  const [paramsAppointments, setParamsAppointments] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {
      date: "",
    },
  });
  const [paramsTeams, setParamsTeams] = useState<ParamGlobal>(defaultParams);
  // const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [selectedTeam, setSelectedTeam] = useState<Option | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentTeamRes | null>(null);
  const [hasAutoSelected, setHasAutoSelected] = useState(false);
  const [modal, setModalOpen] = useState({
    detail: false,
    edit: false,
    create: false,
    completed: false,
    canceled: false,
  })

  const getAppointmentsTeamZ = useGetAppointmentsTeam(selectedTeam?.value ?? "", paramsAppointments);
  const getDetailAppointmentZ = useGetAppointment(selectedAppointment?.id ?? "");
  const updateAppointmentZ = useUpdateAppointment();
  const data = getAppointmentsTeamZ.data?.result.data ?? [];
  const meta = getAppointmentsTeamZ.data?.result.meta;

  const loadTeams = async (inputValue: string) => {
    const response = await getMyTeamsService({
      ...paramsTeams,
      search: inputValue,
    });

    const options = response.result.data.map((item) => ({
      value: item.id,
      label: item.name,
    }));

    if (!hasAutoSelected && options.length > 0) {
      setSelectedTeam(options[0]);
      setHasAutoSelected(true);
    }

    return options;
  };

  const columns = useMemo<CustomColumnDef<AppointmentTeamRes>[]>(() => [
    {
      accessorKey: "time",
      header: "Tijd",
      cell: info => (
        <span>
          {info.row.original.time.start_time}
          {" - "}
          {info.row.original.time.end_time}
        </span>
      )
    },
    {
      accessorKey: "date",
      header: "Datum",
      cell: info => new Date(info.getValue() as string).toLocaleDateString(),
    },
    { accessorKey: "title", header: "Titel", cell: info => info.getValue() },
    {
      accessorKey: "lead",
      header: "Klant",
      cell: info => {
        const leads = info.getValue();
        if (Array.isArray(leads) && leads.length > 0) {
          return (
            <div className="flex flex-col">
              {leads.map(lead => (
                <span key={lead.id} className="text-sm text-gray-700">
                  {lead.name} ({lead.email})
                </span>
              ))}
            </div>
          )
        }
        return "-";
      }
    },
    {
      accessorKey: "status", header: "Status", cell: info =>
      (
        <AppointmentStatusBadge
          status={info.row.original.status}
        />
      )
    },
    // actions
    {
      id: "actions",
      header: "Acties",
      cell: info => {
        const appointment = info.row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="p-2 rounded hover:bg-gray-100">
                <EllipsisVerticalIcon className="h-5 w-5 text-gray-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleShow(appointment);
              }}>
                <EyeIcon className="mr-2 h-4 w-4" /> Bekijk afspraak
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleCreateQuote(appointment);
              }}>
                <FileText className="mr-2 h-4 w-4" /> Offerte maken
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleUploadQuote(appointment);
              }}>
                <Upload className="mr-2 h-4 w-4" /> Offerte uploaden
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleCreateInvoice(appointment);
              }}>
                <FileText className="mr-2 h-4 w-4" /> Factuur maken
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleUploadInvoice(appointment);
              }}>
                <Upload className="mr-2 h-4 w-4" /> Factuur uploaden
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleCreateAgreement(appointment);
              }}>
                <FileText className="mr-2 h-4 w-4" /> Werkopdracht maken
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleUploadAgreement(appointment);
              }}>
                <Upload className="mr-2 h-4 w-4" /> Werkopdracht uploaden
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleReschedule(appointment);
              }}>
                <CalendarPlus className="mr-2 h-4 w-4" /> Afspraak verzetten
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                handleProcessAppointment(appointment);
              }}>
                <Info className="mr-2 h-4 w-4" /> Verwerk afspraak
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      }
    }
  ], []);

  /**
   * Handles changes to the table parameters such as pagination, sorting, and filtering.
   * 
   * @param changed - Partial object containing the parameters that have changed.
   * This function merges the new parameters with the existing ones in the state.
   */
  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParamsAppointments(prev => ({ ...prev, ...changed })),
    [setParamsAppointments]
  );

  /**
    * Maps the quotation status to filter options for the table.
    * 
    * @returns An array of objects containing value and label for each quotation status.
    */
  const statusFilterOptions = Object.entries(appointmentStatusMap).map(
    ([value, { label }]) => ({ value, label })
  );

  const handleAppointmentClick = (appointment: AppointmentTeamRes) => {
    console.log("Appointment clicked:", appointment);
  };
  const handleCreateQuote = (appointment: AppointmentTeamRes) => {
    console.log("Create quote for lead:", appointment);
  };

  const handleUploadQuote = (appointment: AppointmentTeamRes) => {
    console.log("Upload quote for appointment:", appointment);
  };

  const handleCreateInvoice = (appointment: AppointmentTeamRes) => {
    console.log("Create invoice for lead:", appointment);
  };

  const handleUploadInvoice = (appointment: AppointmentTeamRes) => {
    console.log("Upload invoice for appointment:", appointment);
  };

  const handleCreateAgreement = (appointment: AppointmentTeamRes) => {
    console.log("Create work agreement for lead:", appointment);
  };

  const handleUploadAgreement = (appointment: AppointmentTeamRes) => {
    console.log("Upload work agreement for appointment:", appointment);
  };

  const handleReschedule = (appointment: AppointmentTeamRes) => {
    console.log("Reschedule appointment:", appointment);
  };

  const handleProcessAppointment = (appointment: AppointmentTeamRes) => {
    console.log("Process appointment:", appointment);
  };


  const handleEdit = useCallback((appointment: AppointmentTeamRes) => {
    // navigate(`/appointments/edit/${data.id}`);
  }, []);

  const handleShow = useCallback((appointment: AppointmentTeamRes) => {
    // console.log(appointment);
    setModalOpen({ ...modal, detail: true });
    setSelectedAppointment(appointment);
  }, []);

  const handleDelete = useCallback((ids: AppointmentRes[]) => {
    // const appointmentIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    // deleteAppointmentZ.mutateAsync({ ids: appointmentIds, force: false });
  }, []);

  const handleArchive = useCallback((ids: AppointmentRes[]) => {
    // const appointmentIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    // archiveAppointmentZ.mutateAsync({ ids: appointmentIds });
  }, []);

  const handleStatusChange = useCallback((status: AppointmentStatus) => {
    if (selectedAppointment) {
      const formData = new FormData();
      appendIfExists(formData, "_method", "put");
      appendIfExists(formData, "status", status);

      updateAppointmentZ.mutateAsync({
        id: selectedAppointment.id,
        formData: formData
      })
    }
  }, [selectedAppointment, updateAppointmentZ]);

  const handleOpenModalStatus = useCallback((status: AppointmentStatus) => {
    setModalOpen({ ...modal, [status]: true });
    // console.log("Open modal for status:", status);
  }, [modal]);

  return (
    <Layout>
      {/* <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-20 py-6 sm:py-8">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Planning</h1>
              <p className="mt-1 text-sm sm:text-base text-gray-600">
                Beheer uw dagelijkse afspraken en taken
              </p>
            </div>

            <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
              <SelectTrigger className="w-full sm:w-[200px] bg-white">
                <SelectValue placeholder="Select team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map(team => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <EmployeePlanningTabs
              days={days}
              getAppointmentsForDay={getAppointmentsForDay}
            />
          </Card>

          <Card className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <ProjectOpenTasksCard
                openTasks={openTasks}
                onAddTaskClick={() => { }}
                onToggleTaskStatus={() => { }}
              />
            </CardContent>
          </Card>
        </div>
      </div> */}
      <div className="px-[24px] py-6 space-y-6">
        <EmployeePlanningHeader
          onNewQuotation={function (): void {
            throw new Error("Function not implemented.");
          }}
          selectedTeam={selectedTeam}
          setSelectedTeam={setSelectedTeam}
          loadOptions={loadTeams}
        />

        <TableTanstack
          columns={columns}
          data={data}
          meta={meta}
          isLoading={getAppointmentsTeamZ.isLoading}
          params={paramsAppointments}
          onParamsChange={handleParamsChange}
          // onEdit={onEdit}
          // onShow={onShow}
          onDelete={handleDelete}
          onArchive={handleArchive}
          filterOptions={{
            status: {
              label: "Status",
              type: FilterType.SELECT,
              options: statusFilterOptions,
            },
            date: {
              placeholder: "Datum",
              type: FilterType.DATE
            }
          }}
        />

        <EmployeePlanningDetailDialog
          open={modal.detail}
          onOpenChange={(setOpen) => setModalOpen({ ...modal, detail: setOpen })}
          appointment={getDetailAppointmentZ.data?.result ?? null}
          handleOpenModalStatus={handleOpenModalStatus}
        />

        <ConfirmDialog
          open={modal.completed}
          title="Bevestig Voltooiing"
          description="Weet je zeker dat je deze afspraak wilt markeren als voltooid?"
          onCancel={() => setModalOpen({ ...modal, completed: false })}
          onConfirm={() => handleStatusChange('completed')}
        />

        <ConfirmDialog
          open={modal.canceled}
          title="Bevestig Annulering"
          description="Weet je zeker dat je deze afspraak wilt annuleren?"
          onCancel={() => setModalOpen({ ...modal, canceled: false })}
          onConfirm={() => handleStatusChange('canceled')}
        />
      </div>
    </Layout>
  );
};
