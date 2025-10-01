
import { useCallback, useMemo, useState } from "react";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { useGetAdminSubscriptions } from "@/zustand/hooks/useSubscription";
import { AdminSubscriptionRes, mapSubscriptionStatus } from "@/zustand/types/subscriptionT";
import { format } from "date-fns";
import { Layout } from "../layout/Layout";
import { formatIsoToDate } from "@/utils/format";
import SubscriptionBadgeStatus from "./subscription/SubscriptionBadgeStatus";
import SubscriptionBadgePackage from "./subscription/SubscriptionBadgePackage";

const defaultParams: ParamGlobal = {
  page: 1,
  per_page: 10,
  search: "",
  filters: {},
  sorts: {},
};

export function AdminSubscriptionOverview() {
  const [params, setParams] = useState<ParamGlobal>(defaultParams);

  const subscriptionsQuery = useGetAdminSubscriptions(params);
  const data = subscriptionsQuery.data?.result.data ?? [];
  const meta = subscriptionsQuery.data?.result.meta;

  const formatCurrency = useCallback((value?: number, currency: string = "EUR") => {
    if (typeof value !== "number") return undefined;
    return new Intl.NumberFormat("nl-NL", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(value / 100);
  }, []);

  const columns = useMemo<CustomColumnDef<AdminSubscriptionRes>[]>(() => [
    {
      accessorKey: "users",
      header: "Contactpersoon",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.company?.users[0]?.name}</span>
          <span className="text-sm text-muted-foreground">{info.row.original.company?.users[0]?.email}</span>
        </div>
      ),
    },
    {
      accessorKey: "name",
      header: "Bedrijf",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.company?.name}</span>
          <span className="text-sm text-muted-foreground">{info.row.original.company?.email}</span>
        </div>
      ),
    },
    {
      accessorKey: "package",
      header: "Abonnement",
      cell: (info) => <SubscriptionBadgePackage name={info.row.original.package?.package?.name} />,
    },
    {
      accessorKey: "package.interval",
      header: "Frequentie",
      cell: (info) => {
        return <span className="font-medium">{info.row.original.package?.interval}</span>;
      },
    },
    {
      accessorKey: "stripe_status",
      header: "Status",
      cell: (info) => <SubscriptionBadgeStatus status={info.row.original.stripe_status} />,
    },
    {
      accessorKey: "trial_ends_at",
      header: "Proefperiode",
      cell: (info) => formatIsoToDate(info.row.original.trial_ends_at ?? undefined) || "-",
    },
    {
      accessorKey: "created_at",
      header: "Start",
      cell: (info) => formatIsoToDate(info.row.original.created_at),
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
          Abonnementen
        </h1>
        <p className="text-muted-foreground">
          Inzicht in alle actieve en proefabonnementen van bedrijven op het platform.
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
            options: Object.entries(mapSubscriptionStatus).map(([value, { label }]) => ({ value, label })),
          },
        }}
      />
    </Layout>
  );
}
