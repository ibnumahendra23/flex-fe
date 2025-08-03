import { TeamDetails } from "@/types";
import { Layout } from "@/components/layout/Layout";
import { EmployeePlanningHeader } from "@/components/employee/planning/EmployeePlanningHeader";
import { AppointmentRes, appointmentStatusMap } from "@/zustand/types/appointmentT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { useCallback, useMemo, useState } from "react";
import { useGetAppointment } from "@/zustand/hooks/useAppointment";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { useGetMyTeams } from "@/zustand/hooks/useSetting";

const teams: TeamDetails[] = [
  { id: "1", name: "Verkoop Team A", type: "sales", environmentId: "1", color: "#0EA5E9" },
  { id: "3", name: "Uitvoerende Ploeg 1", type: "installation", environmentId: "1", color: "#0EA5E9" }
];


export default function EmployeePlanningPage() {
  const [paramsAppointments, setParamsAppointments] = useState<ParamGlobal>(defaultParams);
  const [paramsTeams, setParamsTeams] = useState<ParamGlobal>(defaultParams);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");

  const getAppointmentServiceZ = useGetAppointment(selectedTeamId, paramsAppointments);
  const getTeamsZ = useGetMyTeams(paramsTeams);


  const data = getAppointmentServiceZ.data?.result.data ?? [];
  const meta = getAppointmentServiceZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<AppointmentRes>[]>(() => [
    { accessorKey: "title", header: "Titel", cell: info => info.getValue() },
    // time
    {
      accessorKey: "start_time",
      header: "Starttijd",
      cell: info => new Date(info.getValue() as string).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    {
      accessorKey: "end_time",
      header: "Eindtijd",
      cell: info => new Date(info.getValue() as string).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    // {
    //   accessorKey: "leads",
    //   header: "Klant",
    //   cell: info => {
    //     const leads = info.row.original.leads;
    //     if (Array.isArray(leads) && leads.length > 0) {
    //       return (
    //         <div className="flex flex-col">
    //           {leads.map(lead => (
    //             <span key={lead.id} className="text-sm text-gray-700">
    //               {lead.name} ({lead.email})
    //             </span>
    //           ))}
    //         </div>
    //       )
    //     }
    //     return "-";
    //   }
    // },
    // {
    //   accessorKey: "planned_start_date",
    //   header: "Datum Start Planning",
    //   cell: info => formatIsoToDate(info.row.original.planned_start_date),
    // },
    // { accessorKey: "total_amount", header: "Bedrag", cell: info => formatEuro(info.getValue() as string) },
    // { accessorKey: "description", header: "Omschrijving", cell: info => info.getValue() },
    // {
    //   accessorKey: "status", header: "Status", cell: info =>
    //   (
    //     <QuoteStatusBadge
    //       status={info.row.original.status}
    //     />
    //   )
    // },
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

  const onEdit = useCallback((data: AppointmentRes) => {
    // navigate(`/appointments/edit/${data.id}`);
  }, []);

  const onShow = useCallback((data: AppointmentRes) => {
    // navigate(`/appointments/${data.id}`);
  }, []);

  const onDelete = useCallback((ids: AppointmentRes[]) => {
    // const appointmentIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    // deleteAppointmentZ.mutateAsync({ ids: appointmentIds, force: false });
  }, []);

  const onArchive = useCallback((ids: AppointmentRes[]) => {
    // const appointmentIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    // archiveAppointmentZ.mutateAsync({ ids: appointmentIds });
  }, []);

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
        <EmployeePlanningHeader onNewQuotation={function (): void {
          throw new Error("Function not implemented.");
        }} />

        <TableTanstack
          columns={columns}
          data={data}
          meta={meta}
          isLoading={getAppointmentServiceZ.isLoading}
          params={paramsAppointments}
          onParamsChange={handleParamsChange}
          onEdit={onEdit}
          onShow={onShow}
          onDelete={onDelete}
          onArchive={onArchive}
          filterOptions={{
            status: {
              label: "Status",
              type: FilterType.SELECT,
              options: statusFilterOptions,
            },
            planned_start_date: {
              placeholder: "Planed Start Date",
              type: FilterType.DATE
            }
          }}
        />
      </div>
    </Layout>
  );
};
