
import { useCallback, useMemo, useState } from "react";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import {
  useDeleteAdminSupport,
  useGetAdminSupports,
} from "@/zustand/hooks/useAdminSupport";
import { AdminSupportTicketRes, mapAdminSupportPriorities, mapAdminSupportStatus } from "@/zustand/types/adminSupportT";
// import { SupportTicketDialog } from "./support/SupportTicketDialog";
import { Layout } from "../layout/Layout";
import SupportBadgeStatus from "./support/SupportBadgeStatus";
import SupportBadgePriority from "./support/SupportBadgePriority";
import { useNavigate } from "react-router-dom";
import { formatIsoToDate } from "@/utils/format";

export function AdminSupportManagement() {
  const navigate = useNavigate();
  const [params, setParams] = useState<ParamGlobal>(defaultParams);

  const getAdminSupportsZ = useGetAdminSupports(params);
  const deleteAdminSupportZ = useDeleteAdminSupport();

  const data = getAdminSupportsZ.data?.result.data ?? [];
  const meta = getAdminSupportsZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<AdminSupportTicketRes>[]>(() => [
    {
      accessorKey: "ticket_number",
      header: "Ticket #",
      cell: (info) => (
        <span className="font-mono text-xs">{info.row.original.ticket_number}</span>
      ),
      size: 100,
    },
    {
      accessorKey: "subject",
      header: "Onderwerp",
    },
    {
      accessorKey: "company",
      header: "Bedrijf",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.company?.name || "Onbekend bedrijf"}</span>
          <span className="text-xs text-muted-foreground">{info.row.original.company?.email || "Geen domein"}  </span>
        </div>
      )
    },
    {
      accessorKey: "category",
      header: "Categorie",
      cell: (info) => info.row.original.category,
    },
    {
      accessorKey: "priority",
      header: "Prioriteit",
      cell: (info) => (
        <SupportBadgePriority priority={info.row.original.priority} />
      ),
    },
    {
      accessorKey: "lead",
      header: "Lead",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.lead?.name || "Onbekende lead"}</span>
          <span className="text-xs text-muted-foreground">{info.row.original.lead?.email || "Geen domein"}  </span>
        </div>
      )
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (info) => <SupportBadgeStatus status={info.row.original.status} />,
    },
    {
      accessorKey: "created_at",
      header: "Aangemaakt",
      cell: (info) => formatIsoToDate(info.row.original.created_at),
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams(prev => ({ ...prev, ...changed })),
    [setParams]
  );

  const statusFilterOptions = Object.entries(mapAdminSupportStatus).map(
    ([value, { label }]) => ({ value, label })
  );

  const priorityFilterOptions = Object.entries(mapAdminSupportPriorities).map(
    ([value, { label }]) => ({ value, label })
  );

  // const handleDelete = async (ids: AdminSupportTicketRes[]) => {
  //   const ticketIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
  //   try {
  //     await deleteAdminSupportZ.mutateAsync({
  //       ids: ticketIds,
  //       force: false
  //     });
  //   } catch (error) {
  //     throw new Error("Failed to delete support ticket: " + error);
  //   }
  // };

  const handleShow = (ticket: AdminSupportTicketRes) => {
    navigate(`/support-overview/${ticket.id}`);
  };

  return (
    <Layout>
      <div className="flex-1">
        <h1 className="text-3xl font-bold tracking-tight">Support tickets</h1>
        <p className="text-sm text-muted-foreground">
          Beheer en monitor alle support tickets en hun status.
        </p>
      </div>
      <TableTanstack
        columns={columns}
        data={data}
        meta={meta}
        params={params}
        onShow={handleShow}
        onParamsChange={handleParamsChange}
        // onDelete={handleDelete}
        isLoading={getAdminSupportsZ.isLoading}
        filterOptions={{
          status: {
            label: "Status",
            type: FilterType.SELECT,
            options: statusFilterOptions,
          },
          priority: {
            label: "Prioriteit",
            type: FilterType.SELECT,
            options: priorityFilterOptions,
          },
        }}
      />
    </Layout>
  );
}
