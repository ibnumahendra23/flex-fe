import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";
import { formatEuro } from "@/utils/format";
import { Input } from "@/components/ui/input";
import { useParams } from "react-router-dom";
import { useDebounce } from "use-debounce";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import {
  useCreateProjectCost,
  useDeleteProjectCosts,
  useGetProjectCosts,
} from "@/zustand/hooks/useProject";
import { ProjectCostReq, ProjectCostRes } from "@/zustand/types/projectT";
import { FormProvider, useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CostDialog } from "./CostDialog";

const defaultProjectCost: ProjectCostReq = {
  costs: [],
};

export const ProjectExpensesTab: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [params, setParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 5 });
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 300);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [modalDelete, setModalDelete] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const getProjectCostsZ = useGetProjectCosts(id || "", params);
  const createProjectCostZ = useCreateProjectCost(id || "");
  const deleteProjectCostZ = useDeleteProjectCosts(id || "");

  const expenses = (getProjectCostsZ.data?.result?.data ?? []) as ProjectCostRes[];
  const meta = getProjectCostsZ.data?.result?.meta;

  const methods = useForm<ProjectCostReq>({
    defaultValues: defaultProjectCost,
  });

  const totalAmount = expenses.reduce((sum, expense) => sum + Number(expense.amount ?? 0), 0);

  const handleStore = (data: ProjectCostReq) => {
    const normalizedCosts = (data.costs as (string | { value: string; label: string })[])
      .map((cost) => (typeof cost === "string" ? cost : cost?.value))
      .filter((value): value is string => Boolean(value));

    if (normalizedCosts.length === 0) return;

    createProjectCostZ.mutateAsync({ costs: normalizedCosts }, {
      onSuccess: () => {
        methods.reset(defaultProjectCost);
        setIsAddOpen(false);
      },
    });
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setModalDelete(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    await deleteProjectCostZ.mutateAsync({ costIds: [deleteId] });
    setModalDelete(false);
    setDeleteId(null);
  };

  const handleChangePage = (direction: "next" | "prev") => {
    setParams((prev) => ({
      ...prev,
      page: direction === "next" ? (prev.page ?? 1) + 1 : Math.max((prev.page ?? 1) - 1, 1),
    }));
  };

  useEffect(() => {
    setParams((prev) => ({ ...prev, search: debouncedSearch, page: 1 }));
  }, [debouncedSearch]);

  const renderExpenseDate = (expense: ProjectCostRes) => {
    const rawDate = expense.date || (expense as unknown as { due_date?: string }).due_date;
    if (!rawDate) return "-";
    try {
      return format(parseISO(rawDate), "d MMMM yyyy", { locale: nl });
    } catch {
      return rawDate;
    }
  };

  const renderExpenseTitle = (expense: ProjectCostRes) => {
    return expense.name || expense.description || "Onbekende kost";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Kosten
          <span className="ml-2 text-muted-foreground">
            Totaal: {formatEuro(totalAmount)}
          </span>
        </h2>
        <Button onClick={() => setIsAddOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Kosten toevoegen
        </Button>
      </div>

      <Input
        placeholder="Zoek kosten..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="max-w-sm"
      />

      {expenses.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">
              Er zijn nog geen kosten gekoppeld aan dit project.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {expenses.map((expense) => {
            const title = renderExpenseTitle(expense);
            const showDescription = Boolean(expense.description) && expense.description !== title;

            return (
              <Card key={expense.id}>
                <CardContent className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-medium">{title}</h3>
                    <p className="text-sm text-muted-foreground">{renderExpenseDate(expense)}</p>
                    {showDescription && (
                      <p className="text-xs text-muted-foreground">{expense.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-lg font-bold">{formatEuro(expense.amount)}</p>
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => handleDelete(expense.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <div className="flex justify-between pt-2">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => handleChangePage("prev")}
              disabled={!meta || meta.current_page <= 1}
            >
              <ChevronLeft />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => handleChangePage("next")}
              disabled={!meta || meta.current_page >= meta.last_page}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}

      <FormProvider {...methods}>
        <CostDialog
          open={isAddOpen}
          onOpenChange={setIsAddOpen}
          handleStore={methods.handleSubmit(handleStore)}
        />
      </FormProvider>

      <ConfirmDialog
        open={modalDelete}
        onCancel={() => setModalDelete(false)}
        onConfirm={handleConfirmDelete}
        title="Kost verwijderen"
        description="Weet je zeker dat je deze kost wilt ontkoppelen van het project?"
        loading={deleteProjectCostZ.isPending}
      />
    </div>
  );
};
