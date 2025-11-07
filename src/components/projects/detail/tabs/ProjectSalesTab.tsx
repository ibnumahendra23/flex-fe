import React, { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { useParams } from "react-router-dom";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { useGetProjectSells } from "@/zustand/hooks/useProject";
import { ProjectSellRes, ProjectSellType } from "@/zustand/types/projectT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { Badge } from "@/components/ui/badge";

const SELL_TABS: { label: string; value: ProjectSellType }[] = [
  { label: "Offertes", value: "quote" },
  { label: "Werkovereenkomsten", value: "agreement" },
  { label: "Facturen", value: "invoice" },
];

export const ProjectSalesTab: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const projectId = id || "";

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

  const columns = useMemo<CustomColumnDef<ProjectSellRes>[]>(() => [
    {
      accessorKey: "number",
      header: "Nummer",
      cell: ({ row }) => renderNumber(row.original),
    },
    {
      accessorKey: "name",
      header: "Naam",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <Badge variant="secondary">{row.original.status ?? "Onbekend"}</Badge>,
    },
    {
      accessorKey: "total_price",
      header: "Totaal",
      cell: ({ row }) => formatEuro(row.original.total_price ?? 0),
      meta: { className: "text-right" },
    },
    {
      accessorKey: "created_at",
      header: "Datum",
      cell: ({ row }) => (row.original.created_at ? formatIsoToDate(row.original.created_at) : "—"),
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleTypeChange = (type: ProjectSellType) => {
    setActiveType(type);
    setParams((prev) => ({ ...prev, page: 1 }));
  };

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
      />
    </div>
  );
};
