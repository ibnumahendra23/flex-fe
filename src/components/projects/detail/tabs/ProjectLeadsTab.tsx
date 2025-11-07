import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import {
  useCreateProjectLead,
  useDeleteProjectLeads,
  useGetProjectLeads,
} from "@/zustand/hooks/useProject";
import { ProjectLeadReq, ProjectLeadRes } from "@/zustand/types/projectT";
import { FormProvider, useForm } from "react-hook-form";
import { ProjectLeadsDialog } from "./ProjectLeadsDialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { formatIsoToDate } from "@/utils/format";

const defaultLeadValues: ProjectLeadReq = {
  leads: [],
};

interface ProjectLeadsTabProps {
  projectId: string;
}

export const ProjectLeadsTab: React.FC<ProjectLeadsTabProps> = ({ projectId }) => {
  const [params, setParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 10 });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ProjectLeadRes[]>([]);

  const leadsQuery = useGetProjectLeads(projectId, params);
  const createLeadMutation = useCreateProjectLead(projectId);
  const deleteLeadMutation = useDeleteProjectLeads(projectId);

  const leads = (leadsQuery.data?.result?.data ?? []) as ProjectLeadRes[];
  const meta = leadsQuery.data?.result?.meta;

  const methods = useForm<ProjectLeadReq>({ defaultValues: defaultLeadValues });

  const columns = useMemo<CustomColumnDef<ProjectLeadRes>[]>(() => [
    {
      accessorKey: "name",
      header: "Lead",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">{row.original.email ?? "—"}</span>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Telefoon",
      cell: ({ row }) => row.original.phone ?? "—",
    },
    {
      accessorKey: "created_at",
      header: "Gekoppeld op",
      cell: ({ row }) => (row.original.created_at ? formatIsoToDate(row.original.created_at) : "—"),
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleStore = (data: ProjectLeadReq) => {
    createLeadMutation.mutate(
      {
        leads: data.leads.map((lead) => (typeof lead === "string" ? lead : lead.value)),
      },
      {
        onSuccess: () => {
          methods.reset(defaultLeadValues);
          setIsDialogOpen(false);
        },
      }
    );
  };

  const handleDeleteRows = useCallback((rows: ProjectLeadRes[]) => {
    if (!rows.length) return;
    setPendingDelete(rows);
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete.length) {
      return;
    }
    await deleteLeadMutation.mutateAsync({ leadIds: pendingDelete.map((lead) => lead.id) });
    setPendingDelete([]);
  };

  useEffect(() => {
    if (createLeadMutation.isSuccess) {
      methods.reset(defaultLeadValues);
      setIsDialogOpen(false);
    }
  }, [createLeadMutation.isSuccess, methods]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Gekoppelde Leads</h2>
        <p className="text-sm text-muted-foreground">
          Beheer welke leads aan dit project gekoppeld zijn
        </p>
      </div>

      <TableTanstack
        columns={columns}
        data={leads}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        isLoading={leadsQuery.isLoading}
        isLoadingAction={deleteLeadMutation.isPending}
        onDelete={handleDeleteRows}
        customHeader={
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setIsDialogOpen(true)}>
              Leads koppelen
            </Button>
          </div>
        }
      />

      <FormProvider {...methods}>
        <ProjectLeadsDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          handleStore={methods.handleSubmit(handleStore)}
        />
      </FormProvider>

      <ConfirmDialog
        open={pendingDelete.length > 0}
        onCancel={() => setPendingDelete([])}
        onConfirm={handleConfirmDelete}
        title="Lead ontkoppelen"
        description="Weet je zeker dat je de geselecteerde leads wilt ontkoppelen?"
        loading={deleteLeadMutation.isPending}
      />
    </div>
  );
};
