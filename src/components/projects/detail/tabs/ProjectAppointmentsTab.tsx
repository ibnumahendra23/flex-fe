import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";
import {
  useCreateProjectAppointment,
  useDeleteProjectAppointments,
  useGetProjectAppointments,
} from "@/zustand/hooks/useProject";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { FormProvider, useForm } from "react-hook-form";
import { ProjectAppointmentReq, ProjectAppointmentRes } from "@/zustand/types/projectT";
import { AppointmentDialog } from "./AppointmentDialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { formatIsoToDate } from "@/utils/format";

const defaultProjectAppointment: ProjectAppointmentReq = {
  appointments: []
};

interface ProjectAppointmentsTabProps {
  projectId: string;
}

export const ProjectAppointmentsTab: React.FC<ProjectAppointmentsTabProps> = ({ projectId }) => {
  const [params, setParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 10 });
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ProjectAppointmentRes[]>([]);

  const getProjectAppointmentsZ = useGetProjectAppointments(projectId, params);
  const createProjectAppointmentZ = useCreateProjectAppointment(projectId);
  const deleteProjectAppointmentZ = useDeleteProjectAppointments(projectId);

  const appointments = (getProjectAppointmentsZ.data?.result?.data ?? []) as ProjectAppointmentRes[];
  const meta = getProjectAppointmentsZ.data?.result?.meta;

  const methods = useForm<ProjectAppointmentReq>({
    defaultValues: defaultProjectAppointment,
  });

  const columns = useMemo<CustomColumnDef<ProjectAppointmentRes>[]>(() => [
    {
      accessorKey: "title",
      header: "Titel",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.title}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.date ? format(parseISO(row.original.date), "d MMM yyyy", { locale: nl }) : "—"}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "time",
      header: "Tijd",
      cell: ({ row }) => {
        const start = row.original.time?.start_time?.slice(0, 5) ?? "--:--";
        const end = row.original.time?.end_time?.slice(0, 5) ?? "--:--";
        return `${start} - ${end}`;
      },
    },
    {
      accessorKey: "team",
      header: "Team",
      cell: ({ row }) => row.original.team?.name ?? "Geen team",
    },
    {
      accessorKey: "lead",
      header: "Leads",
      cell: ({ row }) => row.original.lead?.map((lead) => lead.name).join(", ") || "-",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => row.original.status ?? "-",
    },
    {
      accessorKey: "created_at",
      header: "Aangemaakt",
      cell: ({ row }) => (row.original.created_at ? formatIsoToDate(row.original.created_at) : "-"),
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleStore = (data: ProjectAppointmentReq) => {
    const normalizedAppointments = (data.appointments as (string | { value: string; label: string })[])
      .map((appointment) => (typeof appointment === "string" ? appointment : appointment?.value))
      .filter((value): value is string => Boolean(value));

    createProjectAppointmentZ.mutateAsync({ appointments: normalizedAppointments }, {
      onSuccess: () => {
        methods.reset(defaultProjectAppointment);
        setIsAddOpen(false);
      },
    });
  };

  const handleDeleteRows = useCallback((rows: ProjectAppointmentRes[]) => {
    if (!rows.length) return;
    setPendingDelete(rows);
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete.length) return;
    await deleteProjectAppointmentZ.mutateAsync({ appointmentIds: pendingDelete.map((item) => item.id) });
    setPendingDelete([]);
  };

  useEffect(() => {
    if (createProjectAppointmentZ.isSuccess) {
      methods.reset(defaultProjectAppointment);
      setIsAddOpen(false);
    }
  }, [createProjectAppointmentZ.isSuccess, methods]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Afspraken</h2>
          <p className="text-sm text-muted-foreground">
            Overzicht van afspraken gekoppeld aan dit project
          </p>
        </div>
        <Button onClick={() => setIsAddOpen(true)}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Afspraak toevoegen
        </Button>
      </div>

      <TableTanstack
        columns={columns}
        data={appointments}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        isLoading={getProjectAppointmentsZ.isLoading}
        isLoadingAction={deleteProjectAppointmentZ.isPending}
        onDelete={handleDeleteRows}
      />

      <FormProvider {...methods}>
        <AppointmentDialog
          open={isAddOpen}
          onOpenChange={setIsAddOpen}
          handleStore={methods.handleSubmit(handleStore)}
        />
      </FormProvider>

      <ConfirmDialog
        open={pendingDelete.length > 0}
        onCancel={() => setPendingDelete([])}
        onConfirm={handleConfirmDelete}
        title="Afspraak verwijderen"
        description="Weet je zeker dat je de geselecteerde afspraken wilt verwijderen?"
        loading={deleteProjectAppointmentZ.isPending}
      />
    </div>
  );
};
