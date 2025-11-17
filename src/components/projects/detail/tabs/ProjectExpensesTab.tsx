import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, PlusCircle } from "lucide-react";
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
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";
import { formatEuro } from "@/utils/format";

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

  const totalAmount = expenses.reduce((sum, expense) => sum + Number(expense.amount ?? 0), 0);

  const columns = useMemo<CustomColumnDef<ProjectCostRes>[]>(() => [
    {
      accessorKey: "name",
      header: "Omschrijving",
      cell: ({ row }) => {
        const title = row.original.name || row.original.description || "Onbekende kost";
        return (
          <div className="flex flex-col">
            <span className="font-medium">{title}</span>
            {row.original.description && row.original.description !== title && (
              <span className="text-xs text-muted-foreground">{row.original.description}</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "date",
      header: "Datum",
      cell: ({ row }) => {
        const rawDate = row.original.date ?? (row.original as unknown as { due_date?: string }).due_date;
        if (!rawDate) return "-";
        try {
          return format(parseISO(rawDate), "d MMM yyyy", { locale: nl });
        } catch {
          return rawDate;
        }
      },
    },
    {
      accessorKey: "amount",
      header: "Bedrag",
      cell: ({ row }) => formatEuro(Number(row.original.amount ?? 0)),
      meta: { className: "text-right" },
    },
    {
      accessorKey: "created_at",
      header: "Gekoppeld op",
      cell: ({ row }) => (row.original.created_at ? format(parseISO(row.original.created_at), "d MMM yyyy", { locale: nl }) : "-"),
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
          <p className="text-sm text-muted-foreground">Totaal: {formatEuro(totalAmount)}</p>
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
