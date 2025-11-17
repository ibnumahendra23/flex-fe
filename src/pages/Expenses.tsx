import { useCallback, useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { ExpensesHeader } from "@/components/expenses/ExpensesHeader";
import { ReceiptUploadDialog } from "@/components/layout/quick-actions/ReceiptUploadDialog";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { useNavigate } from "react-router-dom";
import { useCreateExpenseByAi, useGetExpenses } from "@/zustand/hooks/useExpense";
import { ExpenseRes, ExpenseStatusMap, ExpenseTypeMap } from "@/zustand/types/expenseT";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import ExpenseStatusBadge from "@/components/expenses/ExpenseStatusBadge";
import { ExpenseTypeIcon } from "@/components/expenses/ExpenseTypeIcon";
import { exportExpensesService } from "@/zustand/services/expenseService";
import { usePermission } from "@/hooks/usePermission";
import { ReceiptData } from "@/components/layout/quick-actions/types/quickActions";

const Expenses = () => {
  const navigate = useNavigate();
  const { can } = usePermission();

  const permissionPath = ["sale", "expand"] as const;
  const canCreate = can(permissionPath, "create");
  const canUpdate = can(permissionPath, "update");
  const canDelete = can(permissionPath, "delete");
  const canRead = can(permissionPath, "read");

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const useGetExpensesZ = useGetExpenses(params);
  const createExpenseByAiZ = useCreateExpenseByAi();
  const data = useGetExpensesZ.data?.result.data ?? [];
  const meta = useGetExpensesZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<ExpenseRes>[]>(() => [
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
          status={info.row.original.status}
        />
      )
    },
  ], []);

  const [modal, setModal] = useState({
    receipt: false,
  })

  const handleCreate = () => {
    if (!canCreate) return;
    navigate("/expenses/create");
  };

  const handleExportExpenses = async () => {
    if (!canRead) return;
    try {
      const blob = await exportExpensesService({
        filters: params.filters,
      });

      let filename = 'expenses_export.xlsx';

      const disposition = blob.type === "application/json" ? null : 'attachment; filename="expenses.xlsx"';

      const match = disposition?.match(/filename="?(.+)"?/);
      if (match && match[1]) {
        filename = match[1];
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Export error:", err);
    }
  };

  const handleShow = (data: ExpenseRes) => {
    if (!canRead) return;
    navigate(`/expenses/${data.id}`);
  };

  const handleEdit = (data: ExpenseRes) => {
    if (!canUpdate) return;
    navigate(`/expenses/edit/${data.id}`);
  };

  const handleDelete = async (ids: ExpenseRes[]) => {
    if (!canDelete) return;
  }

  const handleOpenReceiptModal = () => {
    if (!canCreate) return;
    setModal((prev) => ({ ...prev, receipt: true }));
  };

  const handleStoreReceipt = async (data: ReceiptData) => {
    if (!data.file) {
      console.error("No receipt file provided");
      return;
    }
    const formData = new FormData();
    formData.append("attachments", data.file, data.file.name);
    if (data.project) {
      formData.append("project_id", data.project);
    }
    try {
      await createExpenseByAiZ.mutateAsync(formData);
    } catch (error) {
      console.error("Failed to upload receipt via AI", error);
      throw error;
    }
  };

  /**
    * Handles changes to the table parameters such as pagination, sorting, and filtering.
    * 
    * @param changed - Partial object containing the parameters that have changed.
    * This function merges the new parameters with the existing ones in the state.
    */
  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams(prev => ({ ...prev, ...changed })),
    [setParams]
  );

  /**
    * Maps the expense status to filter options for the table.
    * 
    * @returns An array of objects containing value and label for each expense status.
    */
  const statusFilterOptions = Object.entries(ExpenseStatusMap).map(
    ([value, { label }]) => ({ value, label })
  );

  const rowPermission = useMemo(() => ({
    show: () => canRead,
    edit: () => canUpdate,
    delete: () => canDelete,
  }), [canRead, canUpdate, canDelete]);

  return (
    <Layout>
      <ExpensesHeader
        handleCreateExpense={handleCreate}
        handleOpenModalReceipt={handleOpenReceiptModal}
        handleExportExpenses={handleExportExpenses}
        canCreate={canCreate}
        canUploadReceipt={canCreate}
        canExport={canRead}
      />

      <div className="space-y-4">
        <TableTanstack
          columns={columns}
          data={data}
          meta={meta}
          isLoading={useGetExpensesZ.isLoading}
          params={params}
          onParamsChange={handleParamsChange}
          onEdit={canUpdate ? handleEdit : undefined}
          onShow={canRead ? handleShow : undefined}
          onDelete={canDelete ? handleDelete : undefined}
          permission={rowPermission}
          // onArchive={onArchive}
          filterOptions={{
            status: {
              label: "Status",
              type: FilterType.SELECT,
              options: statusFilterOptions,
            },
            created_at: {
              placeholder: "Van",
              type: FilterType.DATE
            }
          }}
        />
      </div>

      <ReceiptUploadDialog
        open={modal.receipt}
        onOpenChange={(open) => setModal({ ...modal, receipt: open })}
        onResult={handleStoreReceipt}
      />
    </Layout>
  );
};

export default Expenses;
