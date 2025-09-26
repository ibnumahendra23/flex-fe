
import React, { useCallback, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard } from "lucide-react";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { useGetAdminSubscriptions } from "@/zustand/hooks/useSubscription";
import { AdminSubscriptionRes } from "@/zustand/types/subscriptionT";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Layout } from "../layout/Layout";

const defaultParams: ParamGlobal = {
  page: 1,
  per_page: 10,
  search: "",
  filters: {},
  sorts: {},
};

const statusLabels: Record<string, string> = {
  trialing: "Proef",
  active: "Actief",
  canceled: "Geannuleerd",
  incomplete: "Onvolledig",
  past_due: "Achterstallig",
  unpaid: "Onbetaald",
};

export function AdminSubscriptionOverview() {
  const [params, setParams] = useState<ParamGlobal>(defaultParams);

  const subscriptionsQuery = useGetAdminSubscriptions(params);
  const data = subscriptionsQuery.data?.result.data ?? [];
  const meta = subscriptionsQuery.data?.result.meta;

  const columns = useMemo<CustomColumnDef<AdminSubscriptionRes>[]>(() => [
    {
      accessorKey: "company_name",
      header: "Bedrijf",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.company.name ?? "-"}</span>
          <span className="text-sm text-muted-foreground">{info.row.original.company.email}</span>
        </div>
      ),
    },
    {
      accessorKey: "plan_name",
      header: "Plan",
      cell: (info) => info.row.original.plan_name ?? "-",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (info) => {
        const status = info.row.original.status ?? "-";
        return (
          <Badge variant={status === "active" ? "success" : "secondary"}>
            {statusLabels[status] ?? status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "period_start",
      header: "Start",
      cell: (info) => (info.row.original.period_start ? format(new Date(info.row.original.period_start), "dd-MM-yyyy") : "-"),
    },
    {
      accessorKey: "period_end",
      header: "Einde",
      cell: (info) => (info.row.original.period_end ? format(new Date(info.row.original.period_end), "dd-MM-yyyy") : "-"),
    },
    {
      accessorKey: "next_billing_at",
      header: "Volgende factuur",
      cell: (info) => (info.row.original.next_billing_at ? format(new Date(info.row.original.next_billing_at), "dd-MM-yyyy") : "-"),
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  return (
    <Layout>
      <div className="flex-1">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          Abonnementen Overzicht
        </h1>
        <p className="text-muted-foreground">
          Beheer en monitor alle partners en hun abonnementen
        </p>
      </div>
      <TableTanstack
        columns={columns}
        data={data}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        isLoading={subscriptionsQuery.isLoading}
        filterOptions={{
          status: {
            label: "Status",
            type: FilterType.SELECT,
            options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
          },
        }}
      />
    </Layout>
  );
}
