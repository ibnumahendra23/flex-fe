
import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { mockQuotes } from "@/data/mockData";
import { mockLeads } from "@/data/mockData";

import { QuotePortalLoading } from "@/components/customer-portal/quote/QuotePortalLoading";
import { QuotePortalNotFound } from "@/components/customer-portal/quote/QuotePortalNotFound";
import { QuotePortalContent } from "@/components/customer-portal/quote/QuotePortalContent";
import { FloatingActions } from "@/components/customer-portal/quote/FloatingActions";
import { QuoteRevisionDialog } from "@/components/customer-portal/quote/QuoteRevisionDialog";
import { AcceptQuoteDialog } from "@/components/customer-portal/quote/AcceptQuoteDialog";
import { RejectQuoteDialog } from "@/components/customer-portal/quote/RejectQuoteDialog";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import QuoteStatusBadge from "@/components/leads/badges/QuoteStatusBadge";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { QuotationRes, quotationStatusMap } from "@/zustand/types/quotationT";
import { useGetQuotationsPortal } from "@/zustand/hooks/useQuotation";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";

const CustomerPortalQuote = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getQuotationsPortalZ = useGetQuotationsPortal(id || "", params);
  const data = getQuotationsPortalZ.data?.result.data ?? [];
  const meta = getQuotationsPortalZ.data?.result.meta;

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

  const onShow = (data: QuotationRes) => {
    // Navigate to the quotation detail page
    navigate(`/portal/${id}/quotes/${data.id}`);
  }

  return (
    <TableTanstack
      columns={columns}
      data={data}
      meta={meta}
      isLoading={getQuotationsPortalZ.isLoading}
      params={params}
      onParamsChange={handleParamsChange}
      onShow={onShow}
      // onEdit={onEdit}
      // onDelete={onDelete}
      // onArchive={onArchive}
      permission={{
        edit: (data) => quotationStatusMap.concept.value === data.status,
        delete: (data) => quotationStatusMap.concept.value === data.status,
      }}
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

  );
};

export default CustomerPortalQuote;
