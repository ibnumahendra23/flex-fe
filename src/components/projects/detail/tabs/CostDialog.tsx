import React, { FormEventHandler, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFormContext } from "react-hook-form";
import { Option } from "@/components/ui/react-select/select-search-async-creatable";
import { SelectSearchAsync } from "@/components/ui/react-select/select-search-async";
import { getExpensesService } from "@/zustand/services/expenseService";
import { ExpenseRes } from "@/zustand/types/expenseT";
import { ProjectCostReq } from "@/zustand/types/projectT";
import { formatEuro } from "@/utils/format";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";

interface CostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  handleStore: FormEventHandler<HTMLFormElement>;
}

const buildCostLabel = (expense: ExpenseRes) => {
  const dateLabel = expense.due_date
    ? format(parseISO(expense.due_date), "d MMM yyyy", { locale: nl })
    : "";

  const labelParts = [
    expense.description,
    dateLabel,
    formatEuro(expense.total_amount ?? expense.amount ?? 0),
  ].filter(Boolean);

  return labelParts.join(" • ");
};

export const CostDialog: React.FC<CostDialogProps> = ({ open, onOpenChange, handleStore }) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<ProjectCostReq>();

  const [defaultOptions, setDefaultOptions] = useState<Option[]>([]);

  useEffect(() => {
    loadOptions("").then(setDefaultOptions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOptions = async (search: string): Promise<Option[]> => {
    const response = await getExpensesService({
      page: 1,
      per_page: 50,
      search,
      filters: {},
      sorts: {},
    });

    return response.result.data.map((expense: ExpenseRes) => ({
      value: expense.id,
      label: buildCostLabel(expense),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Kosten koppelen</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleStore}>
          <div className="space-y-4 py-4">
            <SelectSearchAsync
              isMulti
              isClearable
              defaultOptions={defaultOptions}
              loadOptions={loadOptions}
              rules={{
                name: "costs",
                control,
                options: {
                  required: "Selecteer ten minste één kost",
                },
                errors,
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button type="submit">Koppelen</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

