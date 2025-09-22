import { Layout } from "@/components/layout/Layout";
import { EmployeePlanningHeader } from "@/components/employee/planning/EmployeePlanningHeader";
import {
  AppointmentReq,
  AppointmentStatus,
  appointmentStatusMap,
  AppointmentTeamRes,
  AppointmentUpdateReq,
  AppointmentTaskRes,
  AppointmentTaskReq,
  appointmentTaskStatusMap,
  appointmentTypeMap,
  AppointmentNoteRes,
  AppointmentNoteReq,
} from "@/zustand/types/appointmentT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useCreateAppointmentTeam,
  useDeleteAppointment,
  useGetAppointment,
  useGetAppointmentsTeam,
  useUpdateAppointment,
  useGetAppointmentTasks,
  useCreateAppointmentTask,
  useUpdateAppointmentTask,
  useDeleteAppointmentTask,
  useDeleteAppointmentNote,
  useUpdateAppointmentNote,
} from "@/zustand/hooks/useAppointment";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { Option } from "@/components/ui/react-select/select-search-async-creatable";
import { getMyTeamsService } from "@/zustand/services/settingService";
import AppointmentStatusBadge from "@/components/appointments/components/AppointmentStatusBadge";
import { CalendarPlus, FileText, Info, PlusCircle, Upload } from "lucide-react";
import { EmployeePlanningDetailDialog } from "@/components/employee/planning/EmployeePlanningDetailDialog";
import { appendAddress, appendIfExists } from "@/utils/dataTransform";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormProvider, useForm } from "react-hook-form";
import { AppointmentActions } from "@/components/appointments/components/AppointmentActions";
import { formatDateToPayload, formatIsoToDate } from "@/utils/format";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseISO } from "date-fns";
import { AppointmentUpdateActions } from "@/components/appointments/components/AppointmentUpdateActions";
import { Button } from "@/components/ui/button";
import { TaskDialog } from "@/components/projects/detail/tabs/TaskDialog";
import AppointmentTaskStatusBadge from "@/components/appointments/components/AppointmentTaskStatusBadge";
import { keepPreviousData } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

/**
 * Default payloads for create & update flows.
 */
const defaultAppointmentTeam: AppointmentReq = {
  leads: "",
  dates: [
    { date: "", company_agenda_id: null, company_team_id: null },
  ],
  title: "",
  description: "",
  status: Object.keys(appointmentStatusMap)[0] as keyof typeof appointmentStatusMap,
  appointment_type: Object.keys(appointmentTypeMap)[0] as keyof typeof appointmentTypeMap,
  address: {
    street: "",
    postal_code: "",
    house_number: "",
    house_number_addition: undefined,
    city: "",
    province: "",
  },
};

const defaultUpdateAppointmentData: AppointmentUpdateReq = {
  leads: "",
  title: "",
  description: "",
  status: "",
  appointment_type: Object.keys(appointmentTypeMap)[0] as keyof typeof appointmentTypeMap,
  address: {
    street: "",
    postal_code: "",
    house_number: "",
    house_number_addition: undefined,
    city: "",
    province: "",
  },
  date: "",
};

const defaultAppointmentTask: AppointmentTaskReq = {
  description: "",
  status: Object.keys(appointmentTaskStatusMap)[0] as keyof typeof appointmentTaskStatusMap,
  start_date: "",
  end_date: "",
};

/**
 * Page: EmployeePlanningPage
 * - Tab 1: Team Appointments table
 * - Tab 2: Team Appointment Tasks table
 *
 * Notes:
 * - Each tab fetches its dataset *only* when active (using `enabled` flags / conditional IDs).
 * - Code is organized for readability and maintainability, avoiding `any`.
 */
export default function EmployeePlanningPage() {
  const navigate = useNavigate();
  /** Forms */
  const methodsTeam = useForm<AppointmentReq>({ defaultValues: defaultAppointmentTeam });
  const methodsUpdateTeam = useForm<AppointmentUpdateReq>({ defaultValues: defaultUpdateAppointmentData });
  const methodsTask = useForm<AppointmentTaskReq>({ defaultValues: defaultAppointmentTask });

  /** UI State */
  const [activeTab, setActiveTab] = useState<"appointments" | "tasks">("appointments");
  const [paramsAppointments, setParamsAppointments] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: { date: "" },
  });
  const [paramsTasks, setParamsTasks] = useState<ParamGlobal>(defaultParams);
  const [paramsTeams, setParamsTeams] = useState<ParamGlobal>(defaultParams);
  const [selectedTeam, setSelectedTeam] = useState<Option | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentTeamRes | null>(null);
  const [selectedTask, setSelectedTask] = useState<AppointmentTaskRes | null>(null);
  const [hasAutoSelected, setHasAutoSelected] = useState<boolean>(false);
  const [isRescheduled, setIsRescheduled] = useState<boolean>(false);
  const [modal, setModal] = useState({
    detail: false,
    edit: false,
    create: false,
    rescheduled: false,
    completed: false,
    canceled: false,
    taskCreate: false,
    taskEdit: false,
    editNote: false,
    deleteNote: false
  });

  const [selectedNote, setSelectedNote] = useState<AppointmentNoteRes | null>(null);

  /** Queries (conditionally enabled by active tab & team) */
  const teamId = selectedTeam?.value ?? "";
  const isAppointmentsTab = activeTab === "appointments";
  const isTasksTab = activeTab === "tasks";

  const getAppointmentsTeamZ = useGetAppointmentsTeam(teamId, paramsAppointments, {
    enabled: Boolean(teamId) && isAppointmentsTab,
    placeholderData: keepPreviousData
  });

  const getAppointmentTasksZ = useGetAppointmentTasks(teamId, paramsTasks, {
    enabled: Boolean(teamId) && isTasksTab,
    placeholderData: keepPreviousData
  });

  const getDetailAppointmentZ = useGetAppointment(selectedAppointment?.id ?? "", {
    enabled: Boolean(selectedAppointment?.id),
  });

  const createAppointmentTeamZ = useCreateAppointmentTeam();
  const updateAppointmentZ = useUpdateAppointment();
  const deleteAppointmentZ = useDeleteAppointment();

  const createAppointmentTaskZ = useCreateAppointmentTask();
  const updateAppointmentTaskZ = useUpdateAppointmentTask();
  const deleteAppointmentTaskZ = useDeleteAppointmentTask();

  const deleteAppointmentNoteZ = useDeleteAppointmentNote();
  const updateAppointmentNoteZ = useUpdateAppointmentNote();


  /** Data mapping */
  const appointments = getAppointmentsTeamZ.data?.result.data ?? [];
  const appointmentsMeta = getAppointmentsTeamZ.data?.result.meta;
  const tasks = getAppointmentTasksZ.data?.result.data ?? [];
  const tasksMeta = getAppointmentTasksZ.data?.result.meta;
  const detailAppointment = getDetailAppointmentZ.data?.result as AppointmentTeamRes | undefined;

  /** Load team options for header select */
  const loadTeams = async (inputValue: string): Promise<Option[]> => {
    const response = await getMyTeamsService({ ...paramsTeams, search: inputValue });
    const options = response.result.data.map((item) => ({ value: item.id, label: item.name }));

    if (!hasAutoSelected && options.length > 0) {
      setSelectedTeam(options[0]);
      setHasAutoSelected(true);
    }
    return options;
  };

  /** Columns: Appointments */
  const columnsAppointments = useMemo<CustomColumnDef<AppointmentTeamRes>[]>(
    () => [
      {
        accessorKey: "time",
        header: "Time",
        cell: (info) => (
          <span>
            {info.row.original.time.start_time}
            {" - "}
            {info.row.original.time.end_time}
          </span>
        ),
      },
      {
        accessorKey: "date",
        header: "Date",
        cell: (info) => formatIsoToDate(info.row.original.date),
      },
      {
        accessorKey: "title",
        header: "Title",
        cell: (info) => (
          <span
            className="text-blue-600 hover:text-blue-700 cursor-pointer"
            onClick={() => handleShowAppointmentTeamModal(info.row.original)}
          >
            {info.getValue() as string}
          </span>
        ),
      },
      {
        accessorKey: "lead",
        header: "Customer",
        cell: (info) => {
          const leads = info.getValue();
          if (Array.isArray(leads) && leads.length > 0) {
            return (
              <div className="flex flex-col">
                {leads.map((lead) => (
                  <span key={lead.id} className="text-sm text-gray-700">
                    {lead.name} ({lead.email})
                  </span>
                ))}
              </div>
            );
          }
          return "-";
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: (info) => <AppointmentStatusBadge status={info.row.original.status} />,
      },
    ],
    []
  );

  /** Columns: Tasks */
  const columnsTasks = useMemo<CustomColumnDef<AppointmentTaskRes>[]>(
    () => [
      { accessorKey: "description", header: "Description", cell: (info) => info.getValue() as string },
      {
        accessorKey: "start_date",
        header: "Start Date",
        cell: (info) => formatIsoToDate(info.getValue() as string) || "-",
      },
      {
        accessorKey: "end_date",
        header: "End Date",
        cell: (info) => formatIsoToDate(info.getValue() as string) || "-",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: (info) => <AppointmentTaskStatusBadge status={info.row.original.status} />,
      },
    ],
    []
  );

  /** Filter options */
  const statusFilterOptions = useMemo(
    () => Object.entries(appointmentStatusMap).map(([value, { label }]) => ({ value, label })),
    []
  );
  const taskStatusFilterOptions = useMemo(
    () => Object.entries(appointmentTaskStatusMap).map(([value, { label }]) => ({ value, label })),
    []
  );

  /** Handlers: Table params */
  const handleParamsChangeAppointments = useCallback(
    (changed: Partial<ParamGlobal>) => setParamsAppointments((prev) => ({ ...prev, ...changed })),
    []
  );
  const handleParamsChangeTasks = useCallback(
    (changed: Partial<ParamGlobal>) => setParamsTasks((prev) => ({ ...prev, ...changed })),
    []
  );

  /** CRUD: Appointments Team */
  const handleArchive = useCallback((_rows: AppointmentTeamRes[]): void => {
    // TODO: implement when archive endpoint is ready
  }, []);

  const handleCreateAppointmentTeam = async (data: AppointmentReq): Promise<void> => {
    const formData = new FormData();
    appendIfExists(formData, "title", data.title);
    appendIfExists(formData, "description", data.description);
    appendIfExists(formData, "status", data.status);
    appendIfExists(formData, "appointment_type", data.appointment_type);
    appendIfExists(formData, "leads[]", typeof data.leads === "string" ? data.leads : data.leads.value);
    appendAddress(formData, data.address);

    data?.dates?.forEach((d, index) => {
      appendIfExists(formData, `dates[${index}][date]`, formatDateToPayload(d.date));
      appendIfExists(formData, `dates[${index}][company_agenda_id]`, d.company_agenda_id || "");
      appendIfExists(formData, `dates[${index}][company_team_id]`, selectedTeam?.value || d.company_team_id || "");
    });

    try {
      await createAppointmentTeamZ.mutateAsync(formData);
      setModal((prev) => ({ ...prev, create: false }));
      methodsTeam.reset(defaultAppointmentTeam);
    } catch (error) {
      console.error("Failed to create appointment:", error);
    }
  };

  const handleUpdateAppointmentTeam = async (data: AppointmentUpdateReq): Promise<void> => {
    const formData = new FormData();

    appendIfExists(formData, "_method", "PUT");
    if (isRescheduled) {
      appendIfExists(formData, "company_agenda_id", data.company_agenda_id || "");
      appendIfExists(formData, "date", formatDateToPayload(data.date));
      appendIfExists(formData, "status", appointmentStatusMap.rescheduled.value);
    } else {
      appendIfExists(formData, "title", data.title);
      appendIfExists(formData, "description", data.description);
      appendIfExists(formData, "appointment_type", data.appointment_type);
      appendIfExists(formData, "leads[]", typeof data.leads === "string" ? data.leads : data.leads.value);
      appendAddress(formData, data.address);
    }

    try {
      await updateAppointmentZ.mutateAsync({ id: selectedAppointment?.id ?? "", formData, teamId });
      setModal((prev) => ({ ...prev, edit: false }));
      methodsUpdateTeam.reset(defaultUpdateAppointmentData);
      setSelectedAppointment(null);
    } catch (error) {
      console.error("Failed to update appointment:", error);
    }
  };

  const handleDeleteAppointmentTeam = useCallback(
    (rows: AppointmentTeamRes[]): void => {
      const appointmentIds = rows.map((r) => r.id).filter((id): id is string => typeof id === "string");
      deleteAppointmentZ
        .mutateAsync({ ids: appointmentIds, force: false })
        .then(() => setSelectedAppointment(null))
        .catch((error) => {
          throw new Error(`Failed to delete appointment: ${String(error)}`);
        });
    },
    [deleteAppointmentZ]
  );

  const handleUpdateAppointmentStatus = useCallback(
    (status: AppointmentStatus): void => {
      if (!selectedAppointment) return;
      const formData = new FormData();
      appendIfExists(formData, "_method", "PUT");
      appendIfExists(formData, "status", status);
      updateAppointmentZ
        .mutateAsync({ id: selectedAppointment.id, formData, teamId })
        .then(() => setModal((prev) => ({ ...prev, [status]: false })))
        .catch((error) => console.error("Error updating appointment status:", error));
    },
    [selectedAppointment, updateAppointmentZ, teamId]
  );

  const handleUpdateAppointmentStatusTeamModal = (status: AppointmentStatus): void => {
    setModal((prev) => ({ ...prev, [status]: true }));
  };

  const handleCreateAppointmentTeamModal = (): void => {
    setSelectedAppointment(null);
    setModal((prev) => ({ ...prev, create: true }));
  };

  const handleUpdateAppointmentTeamModal = (appointment: AppointmentTeamRes): void => {
    setSelectedAppointment(appointment);
    setIsRescheduled(false);
    setModal((prev) => ({ ...prev, edit: true }));
  };

  const handleShowAppointmentTeamModal = (appointment: AppointmentTeamRes): void => {
    setModal((prev) => ({ ...prev, detail: true }));
    setSelectedAppointment(appointment);
  };

  /** CRUD: Appointment Tasks */
  const handleCreateAppointmentTaskModal = (): void => {
    setSelectedTask(null);
    methodsTask.reset(defaultAppointmentTask);
    setModal((prev) => ({ ...prev, taskCreate: true }));
  };

  const handleEditAppointmentTaskModal = (task: AppointmentTaskRes): void => {
    setSelectedTask(task);
    methodsTask.reset({
      description: task.description ?? "",
      status: task.status,
      start_date: task.start_date ?? "",
      end_date: task.end_date ?? "",
    });
    setModal((prev) => ({ ...prev, taskEdit: true }));
  };

  const handleCreateAppointmentTask = async (data: AppointmentTaskReq): Promise<void> => {
    const formData = new FormData();
    appendIfExists(formData, "description", data.description);
    appendIfExists(formData, "status", data.status);
    appendIfExists(formData, "start_date", formatDateToPayload(data.start_date));
    appendIfExists(formData, "end_date", formatDateToPayload(data.end_date));

    try {
      await createAppointmentTaskZ.mutateAsync({ teamId, task: formData });
      setModal((prev) => ({ ...prev, taskCreate: false }));
      methodsTask.reset(defaultAppointmentTask);
    } catch (error) {
      console.error("Failed to create appointment task:", error);
    }
  };

  const handleUpdateAppointmentTask = async (data: AppointmentTaskReq): Promise<void> => {
    if (!selectedTask) return;

    const formData = new FormData();
    appendIfExists(formData, "_method", "patch");
    appendIfExists(formData, "id", selectedTask.id);
    appendIfExists(formData, "description", data.description);
    appendIfExists(formData, "status", data.status);
    appendIfExists(formData, "start_date", formatDateToPayload(data.start_date));
    appendIfExists(formData, "end_date", formatDateToPayload(data.end_date));

    try {
      await updateAppointmentTaskZ.mutateAsync({ teamId, task: formData });
      setModal((prev) => ({ ...prev, taskEdit: false }));
      methodsTask.reset(defaultAppointmentTask);
      setSelectedTask(null);
    } catch (error) {
      console.error("Failed to update appointment task:", error);
    }
  };

  const handleDeleteAppointmentTasks = useCallback(
    (rows: AppointmentTaskRes[]): void => {
      const ids = rows.map((r) => r.id).filter((id): id is string => typeof id === "string");
      deleteAppointmentTaskZ
        .mutateAsync({ ids, force: false, teamId })
        .catch((error) => {
          throw new Error(`Failed to delete appointment tasks: ${String(error)}`);
        });
    },
    [deleteAppointmentTaskZ, teamId]
  );

  const handleCreateQuote = (appointment: AppointmentTeamRes): void => {
    navigate(`/quotes/create?appointment=${appointment.id}`);
  };
  const handleCreateInvoice = (appointment: AppointmentTeamRes): void => {
    navigate(`/invoices/create?appointment=${appointment.id}`);
  };
  const handleCreateAgreement = (appointment: AppointmentTeamRes): void => {
    navigate(`/workagreements/create?appointment=${appointment.id}`);
  };
  const handleReschedule = (appointment: AppointmentTeamRes): void => {
    setSelectedAppointment(appointment);
    setIsRescheduled(true);
    setModal((prev) => ({ ...prev, edit: true }));
  };


  const handleEditNote = async (note: AppointmentNoteRes) => {
    setModal((prev) => ({ ...prev, editNote: true }));
    setSelectedNote(note);
  };

  const handleUpdateNote = async (note: AppointmentNoteRes, data: AppointmentNoteReq) => {
    try {
      const formData = new FormData();
      appendIfExists(formData, "note", data.note);
      await updateAppointmentNoteZ.mutateAsync({ id: selectedAppointment?.id ?? "", noteId: note.id, formData });
    } catch (error) {
      console.error("Error updating appointment note:", error);
    }
  };

  const handleDeleteNote = async (note: AppointmentNoteRes | null) => {
    setModal((prev) => ({ ...prev, deleteNote: true }));
    setSelectedNote(note);
  };

  const handleDestroyNote = async (note: AppointmentNoteRes | null) => {
    if (!note) return;
    if (!selectedAppointment?.id) return;

    try {
      await deleteAppointmentNoteZ.mutateAsync({ id: selectedAppointment?.id, noteIds: [note.id] });
      setModal({ ...modal, deleteNote: false });
      setSelectedNote(null);
    } catch (error) {
      console.error("Error deleting appointment note:", error);
    }
  };

  /** When detail is loaded, coerce incoming `date` to a Date for the update form. */
  useEffect(() => {
    if (getDetailAppointmentZ.isSuccess && selectedAppointment?.id) {
      const { title, description, appointment_type, lead, address, date, time } = getDetailAppointmentZ.data.result;

      const toDate = (d: unknown): Date | undefined => {
        if (!d) return undefined;
        if (d instanceof Date) return d;
        if (typeof d === "string") return parseISO(d);
        if (typeof d === "number") return new Date(d);
        return undefined;
      };

      methodsUpdateTeam.reset({
        title,
        description,
        date: toDate(date),
        appointment_type,
        leads: lead?.[0] ? { value: lead[0].id, label: lead[0].name } : "",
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
  }, [getDetailAppointmentZ.isSuccess, getDetailAppointmentZ.data, selectedAppointment, methodsUpdateTeam]);

  /** Render */
  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <EmployeePlanningHeader
          selectedTeam={selectedTeam}
          setSelectedTeam={setSelectedTeam}
          loadOptions={loadTeams}
        />

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
          </TabsList>

          {/* Tab 1: Team Appointments */}
          <TabsContent value="appointments" className="mt-4">
            <TableTanstack
              columns={columnsAppointments}
              data={appointments}
              meta={appointmentsMeta}
              isLoading={getAppointmentsTeamZ.isLoading}
              params={paramsAppointments}
              onParamsChange={handleParamsChangeAppointments}
              onEdit={handleUpdateAppointmentTeamModal}
              onDelete={handleDeleteAppointmentTeam}
              onArchive={handleArchive}
              onDropdown={[
                // { label: "Process appointment", icon: Info, onClick: handleShowAppointmentTeamModal },
                // { label: "Upload quotation", icon: Upload, onClick: handleUploadQuote },
                // { label: "Upload invoice", icon: Upload, onClick: handleUploadInvoice },
                // { label: "Upload work order", icon: Upload, onClick: handleUploadAgreement },
                { label: "Create quotation", icon: FileText, onClick: handleCreateQuote },
                { label: "Create invoice", icon: FileText, onClick: handleCreateInvoice },
                { label: "Create work order", icon: FileText, onClick: handleCreateAgreement },
                { label: "Reschedule", icon: CalendarPlus, onClick: handleReschedule },
              ]}
              permission={{
                edit: (appointment) => appointment.status === appointmentStatusMap.scheduled.value || appointment.status === appointmentStatusMap.rescheduled.value,
                dropdownItemVisible: (label, a) => {
                  if (label === "Reschedule") {
                    return a.status === appointmentStatusMap.scheduled.value || a.status === appointmentStatusMap.rescheduled.value;
                  }

                  // create quotation, invoice, and work order visible if status is completed
                  if (["Create quotation", "Create invoice", "Create work order"].includes(label))
                    return a.status === appointmentStatusMap.completed.value;

                  return true;
                },
              }}
              filterOptions={{
                status: { label: "Status", type: FilterType.SELECT, options: statusFilterOptions },
                date: { placeholder: "Date", type: FilterType.DATE },
              }}
              customHeader={
                <Button onClick={handleCreateAppointmentTeamModal} className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Nieuwe Afspraak
                </Button>
              }
            />
          </TabsContent>

          {/* Tab 2: Team Tasks */}
          <TabsContent value="tasks" className="mt-4">
            <TableTanstack<AppointmentTaskRes>
              columns={columnsTasks}
              data={tasks}
              meta={tasksMeta}
              isLoading={getAppointmentTasksZ.isLoading}
              params={paramsTasks}
              onParamsChange={handleParamsChangeTasks}
              onEdit={handleEditAppointmentTaskModal}
              onDelete={handleDeleteAppointmentTasks}
              filterOptions={{
                status: { label: "Status", type: FilterType.SELECT, options: taskStatusFilterOptions },
                date: { placeholder: "Date", type: FilterType.DATE },
              }}
              customHeader={
                <Button onClick={handleCreateAppointmentTaskModal} className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Nieuwe Taak
                </Button>
              }
            />
          </TabsContent>
        </Tabs>

        {/* Detail Dialog */}
        <EmployeePlanningDetailDialog
          open={modal.detail}
          onOpenChange={(prev) => setModal((m) => ({ ...m, detail: prev }))}
          appointment={detailAppointment as AppointmentTeamRes}
          handleOpenModalStatus={handleUpdateAppointmentStatusTeamModal}
          handleDeleteNote={handleDeleteNote}
          handleEditNote={handleEditNote}
        />

        {/* Status Confirmations */}
        <ConfirmDialog
          open={modal.completed}
          title="Confirm Completion"
          description="Are you sure you want to mark this appointment as completed?"
          onCancel={() => setModal((prev) => ({ ...prev, completed: false }))}
          onConfirm={() => handleUpdateAppointmentStatus("completed")}
          isConfirm
        />

        <ConfirmDialog
          open={modal.canceled}
          title="Confirm Cancellation"
          description="Are you sure you want to cancel this appointment?"
          onCancel={() => setModal((prev) => ({ ...prev, canceled: false }))}
          onConfirm={() => handleUpdateAppointmentStatus("canceled")}
          isConfirm
        />

        {/* Note delete and update Confirm */}
        <ConfirmDialog
          open={modal.deleteNote}
          title="Confirm Deletion"
          description="Are you sure you want to delete this note?"
          onCancel={() => setModal((prev) => ({ ...prev, deleteNote: false }))}
          onConfirm={() => handleDestroyNote(selectedNote)}
        />

        {/* Create / Update Modals */}
        <FormProvider {...methodsTeam}>
          <AppointmentActions
            isOpen={modal.create}
            onOpenChange={(prev) => setModal((m) => ({ ...m, create: prev }))}
            onSubmit={handleCreateAppointmentTeam}
            isLoading={createAppointmentTeamZ.isPending}
          />
        </FormProvider>

        <FormProvider {...methodsUpdateTeam}>
          <AppointmentUpdateActions
            isOpen={modal.edit}
            onOpenChange={(prev) => setModal((m) => ({ ...m, edit: prev }))}
            onSubmit={handleUpdateAppointmentTeam}
            isLoading={updateAppointmentZ.isPending}
            isReschedule={isRescheduled}
          />
        </FormProvider>

        <FormProvider {...methodsTask}>
          <TaskDialog
            open={modal.taskCreate}
            onOpenChange={(prev) => setModal((m) => ({ ...m, taskCreate: prev }))}
            handleStore={methodsTask.handleSubmit(handleCreateAppointmentTask)}
          />

          <TaskDialog
            open={modal.taskEdit}
            onOpenChange={(prev) => setModal((m) => ({ ...m, taskEdit: prev }))}
            handleStore={methodsTask.handleSubmit(handleUpdateAppointmentTask)}
          />
        </FormProvider>
      </div>
    </Layout>
  );
}
