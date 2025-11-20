import React, { useMemo, useCallback } from "react";
import TableTanstack, { CustomColumnDef } from "../ui/table-tanstack";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { ApiError, ApiSuccessPaginated, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { UseQueryResult } from "@tanstack/react-query";
import WorkAgreementStatusBadge from "./WorkAgreementStatusBadge";
import { WorkAgreementRes, WorkAgreementStatusMap } from "@/zustand/types/workAgreementT";
import { Download } from "lucide-react";
import { downloadWorkAgreementPdf } from "@/utils/downloadWorkAgreementPdf";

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

const DOWNLOAD_LABEL = "Download overeenkomst";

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


  const handleDownload = useCallback(async (row: WorkAgreementRes) => {
    const leadId = row.leads?.[0]?.id;
    if (!leadId) {
      console.error("Cannot download work agreement without lead information.");
      return;
    }

    try {
      await downloadWorkAgreementPdf(leadId, row.id);
    } catch (error) {
      console.error("Error downloading work agreement:", error);
    }
  }, []);

  const rowPermission = useMemo(() => ({
    show: () => canShow,
    edit: (row: WorkAgreementRes) => canEdit && ![WorkAgreementStatusMap.accepted.value, WorkAgreementStatusMap.rejected.value].includes(row.status),
    delete: (row: WorkAgreementRes) => canDelete && WorkAgreementStatusMap.concept.value === row.status,
    dropdownItemVisible: (label: string, row: WorkAgreementRes) => {
      if (label === DOWNLOAD_LABEL) {
        return Boolean(row.leads?.[0]?.id);
      }
      return true;
    }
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
        onDropdown={[
          {
            label: DOWNLOAD_LABEL,
            icon: Download,
            onClick: handleDownload
          }
        ]}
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
