import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import {
  useCreateProjectCost,
  useDeleteProjectCosts,
  useGetProjectCosts,
} from "@/zustand/hooks/useProject";
import { ProjectCostReq, ProjectCostRes } from "@/zustand/types/projectT";
import { FormProvider, useForm } from "react-hook-form";
import { CostDialog } from "./CostDialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { ExpenseTypeIcon } from "@/components/expenses/ExpenseTypeIcon";
import ExpenseStatusBadge from "@/components/expenses/ExpenseStatusBadge";
import { ExpenseTypeMap } from "@/zustand/types/expenseT";

const defaultProjectCost: ProjectCostReq = {
  costs: [],
};

interface ProjectExpensesTabProps {
  projectId: string;
}

export const ProjectExpensesTab: React.FC<ProjectExpensesTabProps> = ({ projectId }) => {
  const [params, setParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 10 });
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ProjectCostRes[]>([]);

  const getProjectCostsZ = useGetProjectCosts(projectId, params);
  const createProjectCostZ = useCreateProjectCost(projectId);
  const deleteProjectCostZ = useDeleteProjectCosts(projectId);

  const expenses = (getProjectCostsZ.data?.result?.data ?? []) as ProjectCostRes[];
  const meta = getProjectCostsZ.data?.result?.meta;

  const methods = useForm<ProjectCostReq>({
    defaultValues: defaultProjectCost,
  });

  const columns = useMemo<CustomColumnDef<ProjectCostRes>[]>(() => [
    {
      accessorKey: "created_at",
      header: "Datum",
      cell: info => formatIsoToDate(info.row.original.created_at),
    },
    {
      accessorKey: "company",
      header: "Bedrijf",
      cell: info => (
        <span className="text-sm text-gray-700">
          {info.getValue() as string}
        </span>
      )
    },
    {
      accessorKey: "description",
      header: "Omschrijving",
      cell: info => (
        <span className="text-sm text-gray-700">
          {info.getValue() as string}
        </span>
      )
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: info => (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-700 flex items-center">
            {ExpenseTypeIcon({
              type: info.row.original.type,
              className: "inline-block",
              size: 16
            })}
          </span>
          <span>
            {ExpenseTypeMap[info.row.original.type]?.label ? `${ExpenseTypeMap[info.row.original.type].label}` : ""}
          </span>
        </div>
      )
    },
    {
      accessorKey: "amount",
      header: "Bedrag",
      cell: info => formatEuro(info.getValue() as string)
    },
    {
      accessorKey: "total_amount",
      header: "Incl. BTW",
      cell: info => formatEuro(info.getValue() as string),
    },
    {
      accessorKey: "status", header: "Status", cell: info =>
      (
        <ExpenseStatusBadge
          status={info.row.original.status ?? "concept"}
        />
      )
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleStore = (data: ProjectCostReq) => {
    const normalizedCosts = (data.costs as (string | { value: string; label: string })[])
      .map((cost) => (typeof cost === "string" ? cost : cost?.value))
      .filter((value): value is string => Boolean(value));

    if (!normalizedCosts.length) return;

    createProjectCostZ.mutateAsync({ costs: normalizedCosts }, {
      onSuccess: () => {
        methods.reset(defaultProjectCost);
        setIsAddOpen(false);
      },
    });
  };

  const handleDeleteRows = useCallback((rows: ProjectCostRes[]) => {
    if (!rows.length) return;
    setPendingDelete(rows);
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete.length) return;
    await deleteProjectCostZ.mutateAsync({ costIds: pendingDelete.map((cost) => cost.id) });
    setPendingDelete([]);
  };

  useEffect(() => {
    if (createProjectCostZ.isSuccess) {
      methods.reset(defaultProjectCost);
      setIsAddOpen(false);
    }
  }, [createProjectCostZ.isSuccess, methods]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Kosten</h2>
        </div>
        <Button onClick={() => setIsAddOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Kosten toevoegen
        </Button>
      </div>

      <TableTanstack
        columns={columns}
        data={expenses}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        isLoading={getProjectCostsZ.isLoading}
        isLoadingAction={deleteProjectCostZ.isPending}
        onDelete={handleDeleteRows}
      />

      <FormProvider {...methods}>
        <CostDialog
          open={isAddOpen}
          onOpenChange={setIsAddOpen}
          handleStore={methods.handleSubmit(handleStore)}
        />
      </FormProvider>

      <ConfirmDialog
        open={pendingDelete.length > 0}
        onCancel={() => setPendingDelete([])}
        onConfirm={handleConfirmDelete}
        title="Kost verwijderen"
        description="Weet je zeker dat je de geselecteerde kosten wilt ontkoppelen van het project?"
        loading={deleteProjectCostZ.isPending}
      />
    </div>
  );
};
