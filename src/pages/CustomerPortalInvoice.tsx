import { useState, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";

// Assume you have these for Invoice
import { InvoiceRes, invoiceStatusMap } from "@/zustand/types/invoiceT";
import { useGetInvoicesPortal } from "@/zustand/hooks/useInvoice";
import InvoiceStatusBadge from "@/components/leads/badges/InvoiceStatusBadge";

const CustomerPortalInvoice = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getInvoicesPortalZ = useGetInvoicesPortal(id || "", params);

  const data = getInvoicesPortalZ.data?.result.data ?? [];
  const meta = getInvoicesPortalZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<InvoiceRes>[]>(() => [
    { accessorKey: "invoice_number", header: "Nummer", cell: info => info.getValue() },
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
      accessorKey: "payment_date",
      header: "Datum",
      cell: info => formatIsoToDate(info.getValue() as string)
    },
    {
      accessorKey: "expiration_date",
      header: "Vervaldatum",
      cell: info => formatIsoToDate(info.getValue() as string)
    },
    {
      accessorKey: "total_amount",
      header: "Bedrag",
      cell: info => formatEuro(info.getValue() as string)
    },
    {
      accessorKey: "status", header: "Status", cell: info =>
      (
        <InvoiceStatusBadge
          status={info.row.original.status}
        />
      )
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams(prev => ({ ...prev, ...changed })),
    [setParams]
  );

  const statusFilterOptions = Object.entries(invoiceStatusMap).map(
    ([value, { label }]) => ({ value, label })
  );

  const onShow = (data: InvoiceRes) => {
    navigate(`/portal/${id}/invoices/${data.id}`);
  }

  return (
    <TableTanstack
      columns={columns}
      data={data}
      meta={meta}
      isLoading={getInvoicesPortalZ.isLoading}
      params={params}
      onParamsChange={handleParamsChange}
      onShow={onShow}
      // permission={{
      //   edit: (data) => invoiceStatusMap.draft.value === data.status,
      //   delete: (data) => invoiceStatusMap.draft.value === data.status,
      // }}
      filterOptions={{
        status: {
          label: "Status",
          type: FilterType.SELECT,
          options: statusFilterOptions,
        },
        issue_date: {
          placeholder: "Datum Uitgifte",
          type: FilterType.DATE
        }
      }}
    />
  );
};

export default CustomerPortalInvoice;
