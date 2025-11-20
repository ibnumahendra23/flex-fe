import React, { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { useGetProjectSells } from "@/zustand/hooks/useProject";
import { ProjectSellRes, ProjectSellType } from "@/zustand/types/projectT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { Badge } from "@/components/ui/badge";
import QuoteStatusBadge from "@/components/leads/badges/QuoteStatusBadge";
import { QuotationStatus } from "@/zustand/types/quotationT";
import WorkAgreementStatusBadge from "@/components/workagreements/WorkAgreementStatusBadge";
import InvoiceStatusBadge from "@/components/leads/badges/InvoiceStatusBadge";
import { InvoiceStatus } from "@/zustand/types/invoiceT";
import { WorkAgreementStatus } from "@/zustand/types/workAgreementT";
import { useNavigate } from "react-router-dom";

const SELL_TABS: { label: string; value: ProjectSellType }[] = [
  { label: "Offertes", value: "quote" },
  { label: "Werkovereenkomsten", value: "agreement" },
  { label: "Facturen", value: "invoice" },
];

interface ProjectSalesTabProps {
  projectId: string;
}

export const ProjectSalesTab: React.FC<ProjectSalesTabProps> = ({ projectId }) => {
  const navigate = useNavigate();
  const [activeType, setActiveType] = useState<ProjectSellType>("quote");
  const [params, setParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 10 });

  const pendingLabel = useMemo(() => {
    switch (activeType) {
      case "quote":
        return "Offertes";
      case "agreement":
        return "Werkovereenkomsten";
      case "invoice":
        return "Facturen";
      default:
        return "Documenten";
    }
  }, [activeType]);

  const renderNumber = (sell: ProjectSellRes) => {
    if (sell.quotation_number) return sell.quotation_number;
    if (sell.invoice_number) return sell.invoice_number;
    if (sell.agreement_number) return sell.agreement_number;
    return "—";
  };

  const sellsQuery = useGetProjectSells(projectId, params, activeType);
  const sells = sellsQuery.data?.result?.data ?? [];
  const meta = sellsQuery.data?.result?.meta;

  const columns = useMemo<CustomColumnDef<ProjectSellRes>[]>(() => {
    switch (activeType) {
      case "quote":
        return [
          { accessorKey: "quote_number", header: "Nummer", cell: ({ row }) => row.original.quote_number || renderNumber(row.original) },
          { accessorKey: "planned_start_date", header: "Datum Start Planning", cell: ({ row }) => formatIsoToDate(row.original.planned_start_date) || "—" },
          { accessorKey: "total_amount", header: "Bedrag", cell: ({ row }) => formatEuro(row.original.total_amount ?? 0) },
          { accessorKey: "expiration_date", header: "Vervaldatum", cell: ({ row }) => row.original.expiration_date ? formatIsoToDate(row.original.expiration_date) : "—" },
          {
            accessorKey: "status", header: "Status", cell: info =>
            (
              <QuoteStatusBadge
                status={info.row.original.status as QuotationStatus}
              />
            )
          },
        ];
      case "agreement":
        return [
          { accessorKey: "agreement_number", header: "Nummer", cell: ({ row }) => row.original.agreement_number || renderNumber(row.original) },
          { accessorKey: "start_date", header: "Datum", cell: ({ row }) => formatIsoToDate(row.original.start_date) || "—" },
          { accessorKey: "amount", header: "Bedrag", cell: ({ row }) => formatEuro(row.original.amount ?? 0) },
          {
            accessorKey: "status", header: "Status", cell: info =>
            (
              <WorkAgreementStatusBadge
                status={info.row.original.status as WorkAgreementStatus}
              />
            )
          },
        ];
      case "invoice":
        return [
          { accessorKey: "invoice_number", header: "Nummer", cell: ({ row }) => row.original.invoice_number || renderNumber(row.original) },
          { accessorKey: "payment_date", header: "Datum", cell: ({ row }) => formatIsoToDate(row.original.payment_date) || "—" },
          { accessorKey: "total_amount", header: "Bedrag", cell: ({ row }) => formatEuro(row.original.total_amount ?? 0) },
          { accessorKey: "expiration_date", header: "Vervaldatum", cell: ({ row }) => row.original.expiration_date ? formatIsoToDate(row.original.expiration_date) : "—" },
          {
            accessorKey: "status", header: "Status", cell: info =>
            (
              <InvoiceStatusBadge
                status={info.row.original.status as InvoiceStatus}
              />
            )
          },
        ];
      default:
        return [
          { accessorKey: "number", header: "Nummer", cell: ({ row }) => renderNumber(row.original) },
          { accessorKey: "name", header: "Naam" },
          { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant="secondary">{row.original.status ?? "Onbekend"}</Badge> },
          { accessorKey: "total_price", header: "Totaal", cell: ({ row }) => formatEuro(row.original.total_price ?? 0), meta: { className: "text-right" } },
          { accessorKey: "created_at", header: "Datum", cell: ({ row }) => (row.original.created_at ? formatIsoToDate(row.original.created_at) : "—") },
        ];
    }
  }, [activeType]);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleTypeChange = (type: ProjectSellType) => {
    setActiveType(type);
    setParams((prev) => ({ ...prev, page: 1 }));
  };

  const handleShow = (sell: ProjectSellRes) => {
    switch (activeType) {
      case "quote":
        navigate(`/quotes/${sell.id}`);
        break;
      case "agreement":
        navigate(`/work-agreements/${sell.id}`);
        break;
      case "invoice":
        navigate(`/invoices/${sell.id}`);
        break;
      default:
        break;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h2 className="text-xl font-semibold">{pendingLabel}</h2>
        <div className="flex flex-wrap gap-2">
          {SELL_TABS.map((tab) => (
            <Button
              key={tab.value}
              variant={tab.value === activeType ? "default" : "outline"}
              size="sm"
              onClick={() => handleTypeChange(tab.value)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      <TableTanstack
        columns={columns}
        data={sells}
        meta={meta}
        isLoading={sellsQuery.isLoading}
        params={params}
        onParamsChange={handleParamsChange}
        containerSearchClassName="sm:w-1/3"
        onShow={handleShow}
      />
    </div>
  );
};
