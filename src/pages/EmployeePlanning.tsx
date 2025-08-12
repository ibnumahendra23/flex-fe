import { Layout } from "@/components/layout/Layout";
import { EmployeePlanningHeader } from "@/components/employee/planning/EmployeePlanningHeader";
import { AppointmentReq, AppointmentStatus, appointmentStatusMap, AppointmentTeamRes, AppointmentUpdateReq } from "@/zustand/types/appointmentT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCreateAppointmentTask, useCreateAppointmentTeam, useDeleteAppointment, useDeleteAppointmentTask, useGetAppointment, useGetAppointmentsTeam, useGetAppointmentTask, useGetAppointmentTasks, useUpdateAppointment, useUpdateAppointmentTask } from "@/zustand/hooks/useAppointment";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { Option } from "@/components/ui/react-select/select-search-async-creatable";
import { getMyTeamsService } from "@/zustand/services/settingService";
import AppointmentStatusBadge from "@/components/appointments/components/AppointmentStatusBadge";
import { CalendarPlus, EllipsisVerticalIcon, EyeIcon, FileText, Info, Upload } from "lucide-react";
import { EmployeePlanningDetailDialog } from "@/components/employee/planning/EmployeePlanningDetailDialog";
import { appendAddress, appendIfExists } from "@/utils/dataTransform";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormProvider, useForm } from "react-hook-form";
import { AppointmentActions } from "@/components/appointments/components/AppointmentActions";
import { formatDateToPayload } from "@/utils/format";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseISO } from "date-fns";
import { AppointmentUpdateActions } from "@/components/appointments/components/AppointmentUpdateActions";

const defaultAppointmentData: AppointmentReq = {
  leads: "",
  dates: [
    {
      date: "",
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

const defaultUpdateAppointmentData: AppointmentUpdateReq = {
  leads: "",
  title: "",
  description: "",
  status: "",
  appointment_type: "quotation",
  address: {
    street: "",
    postal_code: "",
    house_number: "",
    house_number_addition: undefined,
    city: "",
    province: ""
  },
  date: ""
}

export default function EmployeePlanningPage() {
  const methods = useForm<AppointmentReq>({
    defaultValues: defaultAppointmentData,
  });

  const methodsUpdate = useForm<AppointmentUpdateReq>({
    defaultValues: defaultUpdateAppointmentData,
  });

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
  const [modal, setModal] = useState({
    detail: false,
    edit: false,
    create: false,
    completed: false,
    canceled: false,
  })

  const getAppointmentsTeamZ = useGetAppointmentsTeam(selectedTeam?.value ?? "", paramsAppointments);
  const getDetailAppointmentZ = useGetAppointment(selectedAppointment?.id ?? "");
  const createTeamAppointmentZ = useCreateAppointmentTeam();
  const updateAppointmentZ = useUpdateAppointment();
  const deleteAppointmentZ = useDeleteAppointment();

  // const getAppointmentTasksZ = useGetAppointmentTasks(selectedAppointment?.id ?? "", paramsAppointments);
  // const getAppointmentTaskZ = useGetAppointmentTask(selectedAppointment?.id ?? "");
  // const createAppointmentTaskZ = useCreateAppointmentTask();
  // const updateAppointmentTaskZ = useUpdateAppointmentTask();
  // const deleteAppointmentTaskZ = useDeleteAppointmentTask();

  const data = getAppointmentsTeamZ.data?.result.data ?? [];
  const meta = getAppointmentsTeamZ.data?.result.meta;
  const detailAppointment = getDetailAppointmentZ.data?.result;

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
      accessorKey: "id",
      header: "ID",
      cell: info => info.getValue(),
    },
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
    {
      accessorKey: "title",
      header: "Titel",
      cell: info => (
        <span className="text-blue-600 hover:text-blue-700 cursor-pointer"
          onClick={() => handleShow(info.row.original)}
        >
          {info.getValue() as string}
        </span>
      )
    },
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

  const handleShow = (appointment: AppointmentTeamRes) => {
    setModal((prev) => ({ ...prev, detail: true }));
    setSelectedAppointment(appointment);
  }

  const handleDelete = useCallback((ids: AppointmentTeamRes[]) => {
    const appointmentIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    try {
      deleteAppointmentZ.mutateAsync({
        ids: appointmentIds,
        force: false
      });
      setSelectedAppointment(null);
    } catch (error) {
      throw new Error("Failed to delete appointment: " + error);
    }
  }, []);

  const handleArchive = useCallback((ids: AppointmentTeamRes[]) => {
    // const appointmentIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    // archiveAppointmentZ.mutateAsync({ ids: appointmentIds });
  }, []);

  const handleCreate = async (data: AppointmentReq) => {
    console.log(data);

    const formData = new FormData();

    appendIfExists(formData, "title", data.title);
    appendIfExists(formData, "description", data.description);
    appendIfExists(formData, "status", data.status);
    appendIfExists(formData, "appointment_type", data.appointment_type);
    appendIfExists(formData, "leads[]", typeof data.leads === "string" ? data.leads : data.leads.value);

    appendAddress(formData, data.address);

    data?.dates?.forEach((date, index) => {
      appendIfExists(formData, `dates[${index}][date]`, formatDateToPayload(date.date));
      appendIfExists(formData, `dates[${index}][company_agenda_id]`, date.company_agenda_id || "");
      appendIfExists(formData, `dates[${index}][company_team_id]`, selectedTeam?.value || date.company_team_id || "");
    });

    try {
      await createTeamAppointmentZ.mutateAsync(formData);
      setModal({ ...modal, create: false });
      methods.reset(defaultAppointmentData);
    } catch (error) {
      console.error("Failed to create appointment:", error);
    }
  };


  const handleUpdate = async (data: AppointmentUpdateReq) => {
    const formData = new FormData();
    appendIfExists(formData, "_method", "PUT");
    appendIfExists(formData, "title", data.title);
    appendIfExists(formData, "description", data.description);
    appendIfExists(formData, "appointment_type", data.appointment_type);
    appendIfExists(formData, "leads[]", typeof data.leads === "string" ? data.leads : data.leads.value);
    appendAddress(formData, data.address);
    appendIfExists(formData, "company_agenda_id", data.company_agenda_id || "");
    appendIfExists(formData, "date", formatDateToPayload(data.date));

    try {
      updateAppointmentZ.mutateAsync({ id: selectedAppointment?.id ?? "", formData, teamId: selectedTeam?.value || "" });
      setModal({ ...modal, edit: false });
      methodsUpdate.reset(defaultUpdateAppointmentData);
      setSelectedAppointment(null);
    } catch (error) {
      console.error("Failed to update appointment:", error);
    }
  }

  const handleStatusChange = useCallback((status: AppointmentStatus) => {
    try {
      if (selectedAppointment) {
        const formData = new FormData();
        appendIfExists(formData, "_method", "PUT");
        appendIfExists(formData, "status", status);
        updateAppointmentZ.mutateAsync({ id: selectedAppointment.id, formData, teamId: selectedTeam?.value || "" });
        setModal({ ...modal, [status]: false });
      }
    } catch (error) {
      console.error("Error updating appointment status:", error);
    }
  }, [selectedAppointment, updateAppointmentZ, modal]);

  const handleOpenModalStatus = (status: AppointmentStatus) => {
    setModal({ ...modal, [status]: true });
  };

  const handleCreateModal = () => {
    setSelectedAppointment(null);
    setModal({ ...modal, create: true });
  };

  const handleUpdateModal = (appointment: AppointmentTeamRes) => {
    setSelectedAppointment(appointment);
    setModal({ ...modal, edit: true });
  };


  useEffect(() => {
    if (getDetailAppointmentZ.isSuccess && selectedAppointment?.id) {
      const { title, description, appointment_type, lead, address, date, time } =
        getDetailAppointmentZ.data.result;

      const toDate = (d: unknown): Date | undefined => {
        if (!d) return undefined;
        if (d instanceof Date) return d;
        if (typeof d === "string") return parseISO(d);
        if (typeof d === "number") return new Date(d);
        return undefined;
      };

      methodsUpdate.reset({
        title,
        description,
        date: toDate(date),
        appointment_type,
        leads: lead?.[0]
          ? { value: lead[0].id, label: lead[0].name }
          : "",
        company_agenda_id: time?.id != null ? String(time.id) : "",
        address: {
          ...address,
          postal_code:
            typeof address.postal_code === "string"
              ? { label: address.postal_code, value: address.postal_code }
              : address.postal_code,
        },
      });
    }
  }, [getDetailAppointmentZ.isSuccess, getDetailAppointmentZ.data, selectedAppointment, methodsUpdate]);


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
          onCreate={handleCreateModal}
          selectedTeam={selectedTeam}
          setSelectedTeam={setSelectedTeam}
          loadOptions={loadTeams}
        />

        <TableTanstack
          columns={columns}
          data={data}
          meta={meta}
          isLoading={getAppointmentsTeamZ.isLoading}
          // isLoadingActions={updateAppointmentZ.isPending || deleteAppointmentZ.isPending}
          params={paramsAppointments}
          onParamsChange={handleParamsChange}
          onEdit={handleUpdateModal}
          // onShow={onShow}
          onDelete={handleDelete}
          onArchive={handleArchive}
          onDropdown={[
            { label: "Offerte maken", icon: FileText, onClick: handleCreateQuote },
            { label: "Offerte uploaden", icon: Upload, onClick: handleUploadQuote },
            { label: "Factuur maken", icon: FileText, onClick: handleCreateInvoice },
            { label: "Factuur uploaden", icon: Upload, onClick: handleUploadInvoice },
            { label: "Werkopdracht maken", icon: FileText, onClick: handleCreateAgreement },
            { label: "Werkopdracht uploaden", icon: Upload, onClick: handleUploadAgreement },
            { label: "Afspraak verzetten", icon: CalendarPlus, onClick: handleReschedule },
            { label: "Verwerk afspraak", icon: Info, onClick: handleProcessAppointment }
          ]}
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
          onOpenChange={(prev) => setModal({ ...modal, detail: prev })}
          appointment={detailAppointment as AppointmentTeamRes}
          handleOpenModalStatus={handleOpenModalStatus}
        />

        <ConfirmDialog
          open={modal.completed}
          title="Bevestig Voltooiing"
          description="Weet je zeker dat je deze afspraak wilt markeren als voltooid?"
          onCancel={() => setModal({ ...modal, completed: false })}
          onConfirm={() => handleStatusChange('completed')}
          isConfirm
        />

        <ConfirmDialog
          open={modal.canceled}
          title="Bevestig Annulering"
          description="Weet je zeker dat je deze afspraak wilt annuleren?"
          onCancel={() => setModal({ ...modal, canceled: false })}
          onConfirm={() => handleStatusChange('canceled')}
        />

        <FormProvider {...methods}>
          <AppointmentActions
            isOpen={modal.create}
            onOpenChange={(prev) => setModal({ ...modal, create: prev })}
            onSubmit={handleCreate}
            isLoading={createTeamAppointmentZ.isPending}
          />
        </FormProvider>

        <FormProvider {...methodsUpdate}>
          <AppointmentUpdateActions
            isOpen={modal.edit}
            onOpenChange={(prev) => setModal({ ...modal, edit: prev })}
            onSubmit={handleUpdate}
            isLoading={updateAppointmentZ.isPending}
            appointmentId={selectedAppointment?.id}
          />
        </FormProvider>
      </div>
    </Layout>
  );
};
