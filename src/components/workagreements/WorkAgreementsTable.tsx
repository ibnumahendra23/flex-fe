import React, { useMemo, useCallback } from "react";
import TableTanstack, { CustomColumnDef } from "../ui/table-tanstack";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { ApiError, ApiSuccessPaginated, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { UseQueryResult } from "@tanstack/react-query";
import WorkAgreementStatusBadge from "./WorkAgreementStatusBadge";
import { WorkAgreementRes, WorkAgreementStatusMap } from "@/zustand/types/workAgreementT";

interface WorkAgreementsTableProps {
  params: ParamGlobal;
  setParams: React.Dispatch<React.SetStateAction<ParamGlobal>>;
  onShow?: (row: WorkAgreementRes) => void;
  onEdit?: (row: WorkAgreementRes) => void;
  onDelete?: (rows: WorkAgreementRes[]) => void;
  onArchive?: (rows: WorkAgreementRes[]) => void;
  getWorkAgreementsZ: UseQueryResult<ApiSuccessPaginated<WorkAgreementRes>, ApiError>
  canShow?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const WorkAgreementsTable: React.FC<WorkAgreementsTableProps> = ({ params, setParams, onEdit, onDelete, onArchive, onShow, getWorkAgreementsZ, canShow = true, canEdit = true, canDelete = true }) => {
  const data = getWorkAgreementsZ.data?.result.data ?? [];
  const meta = getWorkAgreementsZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<WorkAgreementRes>[]>(() => [
    { accessorKey: "agreement_number", header: "Nummer", cell: info => info.getValue() },
    {
      accessorKey: "leads",
      header: "Klant",
      cell: info => {
        const leads = info.row.original.leads;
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
      accessorKey: "start_date",
      header: "Datum",
      cell: info => formatIsoToDate(info.getValue() as string)
    },
    { accessorKey: "amount", header: "Bedrag", cell: info => formatEuro(info.getValue() as string) },
    {
      accessorKey: "status", header: "Status", cell: info =>
      (
        <WorkAgreementStatusBadge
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
    (changed: Partial<ParamGlobal>) => setParams(prev => ({ ...prev, ...changed })),
    [setParams]
  );

  /**
    * Maps the quotation status to filter options for the table.
    * 
    * @returns An array of objects containing value and label for each quotation status.
    */
  const statusFilterOptions = Object.entries(WorkAgreementStatusMap).map(
    ([value, { label }]) => ({ value, label })
  );


  const rowPermission = useMemo(() => ({
    show: () => canShow,
    edit: (row: WorkAgreementRes) => canEdit && (WorkAgreementStatusMap.concept.value === row.status || WorkAgreementStatusMap.revision.value === row.status),
    delete: (row: WorkAgreementRes) => canDelete && WorkAgreementStatusMap.concept.value === row.status,
  }), [canShow, canEdit, canDelete]);

  return (
    <div className="space-y-4">
      <TableTanstack
        columns={columns}
        data={data}
        meta={meta}
        isLoading={getWorkAgreementsZ.isLoading}
        params={params}
        onParamsChange={handleParamsChange}
        onEdit={onEdit}
        onShow={onShow}
        onDelete={onDelete}
        onArchive={onArchive}
        permission={rowPermission}
        filterOptions={{
          status: {
            label: "Status",
            type: FilterType.SELECT,
            options: statusFilterOptions,
          },
          start_date: {
            placeholder: "Van",
            type: FilterType.DATE
          }
        }}
      />
    </div>
  );
};
