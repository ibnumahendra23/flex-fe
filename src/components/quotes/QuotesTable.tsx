import React, { useMemo, useCallback } from "react";
import TableTanstack, { CustomColumnDef } from "../ui/table-tanstack";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { ApiError, ApiSuccessPaginated, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { UseQueryResult } from "@tanstack/react-query";
import { QuotationRes, quotationStatusMap } from "@/zustand/types/quotationT";
import QuoteStatusBadge from "../leads/badges/QuoteStatusBadge";
import { Download } from "lucide-react";
import { downloadQuotationPdf } from "@/utils/downloadQuotationPdf";

interface QuotesTableProps {
  params: ParamGlobal;
  setParams: React.Dispatch<React.SetStateAction<ParamGlobal>>;
  onShow?: (row: QuotationRes) => void;
  onEdit?: (row: QuotationRes) => void;
  onDelete?: (rows: QuotationRes[]) => void;
  onArchive?: (rows: QuotationRes[]) => void;
  getQuotationsZ: UseQueryResult<ApiSuccessPaginated<QuotationRes>, ApiError>
  canShow?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
}

const DOWNLOAD_LABEL = "Download offerte";

export const QuotesTable: React.FC<QuotesTableProps> = ({ params, setParams, onEdit, onDelete, onArchive, onShow, getQuotationsZ, canShow = true, canEdit = true, canDelete = true }) => {
  const data = getQuotationsZ.data?.result.data ?? [];
  const meta = getQuotationsZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<QuotationRes>[]>(() => [
    { accessorKey: "quote_number", header: "Nummer", cell: info => info.getValue() },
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
      accessorKey: "planned_start_date",
      header: "Datum Start Planning",
      cell: info => formatIsoToDate(info.row.original.planned_start_date),
    },
    { accessorKey: "total_amount", header: "Bedrag", cell: info => formatEuro(info.getValue() as string) },
    { accessorKey: "description", header: "Omschrijving", cell: info => info.getValue() },
    {
      accessorKey: "status", header: "Status", cell: info =>
      (
        <QuoteStatusBadge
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
  const statusFilterOptions = Object.entries(quotationStatusMap).map(
    ([value, { label }]) => ({ value, label })
  );

  const handleDownload = useCallback(async (row: QuotationRes) => {
    const leadId = row.leads?.[0]?.id;
    if (!leadId) {
      console.error("Cannot download quotation without lead information.");
      return;
    }

    try {
      await downloadQuotationPdf(leadId, row.id);
    } catch (error) {
      console.error("Error downloading quotation:", error);
    }
  }, []);

  const rowPermission = useMemo(() => ({
    show: () => canShow,
    edit: (row: QuotationRes) => canEdit && ![quotationStatusMap.accepted.value, quotationStatusMap.rejected.value].includes(row.status),
    delete: (row: QuotationRes) => canDelete && quotationStatusMap.concept.value === row.status,
    dropdownItemVisible: (label: string, row: QuotationRes) => {
      if (label === DOWNLOAD_LABEL) {
        return Boolean(row.leads?.[0]?.id);
      }
      return true;
    },
  }), [canShow, canEdit, canDelete]);

  return (
    <div className="space-y-4">
      <TableTanstack
        columns={columns}
        data={data}
        meta={meta}
        isLoading={getQuotationsZ.isLoading}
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
          planned_start_date: {
            placeholder: "Datum Start Planning",
            type: FilterType.DATE
          }
        }}
      />
    </div>
  );
};
