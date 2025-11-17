import { useCallback, useMemo, useState } from "react";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { Button } from "@/components/ui/button";
import { Plus, PlusCircle } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { useNavigate } from "react-router-dom";
import SupportBadgeStatus from "@/components/admin/support/SupportBadgeStatus";
import SupportBadgePriority from "@/components/admin/support/SupportBadgePriority";
import {
  SupportTicketReq,
  SupportTicketRes,
  supportPriorityOptions,
  supportStatusOptions,
} from "@/zustand/types/supportT";
import { useCreateSupport, useGetSupports } from "@/zustand/hooks/useSupport";
import { formatIsoToDate } from "@/utils/format";
import { SupportTicketDialog } from "@/components/admin/support/SupportTicketDialog";
import { appendIfExists } from "@/utils/dataTransform";

const Support = () => {
  const navigate = useNavigate();
  const [params, setParams] = useState<ParamGlobal>(defaultParams);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const getSupportsZ = useGetSupports(params);
  const createSupportZ = useCreateSupport();

  const data = getSupportsZ.data?.result.data ?? [];
  const meta = getSupportsZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<SupportTicketRes>[]>(() => [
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
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.subject}</span>
          <span className="text-xs text-muted-foreground line-clamp-1">
            {info.row.original.message}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: "Categorie",
      cell: (info) => <span className="capitalize">{info.row.original.category}</span>,
    },
    {
      accessorKey: "priority",
      header: "Prioriteit",
      cell: (info) => <SupportBadgePriority priority={info.row.original.priority} />,
      size: 120,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (info) => <SupportBadgeStatus status={info.row.original.status} />,
      size: 140,
    },
    {
      accessorKey: "created_at",
      header: "Aangemaakt",
      cell: (info) => formatIsoToDate(info.row.original.created_at),
      size: 140,
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleShow = (ticket: SupportTicketRes) => {
    navigate(`/support/${ticket.id}`);
  };

  const handleCreateTicket = async (values: SupportTicketReq) => {
    try {
      const formData = new FormData();
      appendIfExists(formData, "lead_id", values.lead_id);
      appendIfExists(formData, "subject", values.subject);
      appendIfExists(formData, "message", values.message);
      appendIfExists(formData, "category", values.category);
      appendIfExists(formData, "priority", values.priority);
      values.tags?.forEach((tag) => appendIfExists(formData, "tags[]", typeof tag === "string" ? tag : tag.text));
      await createSupportZ.mutateAsync(formData);
      setShowCreateDialog(false);
    } catch (error) {
      console.error("Error creating support ticket:", error);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Support tickets</h1>
          <p className="text-sm text-muted-foreground">
            Maak nieuwe tickets aan en volg de status van je support verzoeken.
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nieuw ticket
        </Button>
      </div>

      <TableTanstack
        columns={columns}
        data={data}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        onShow={handleShow}
        isLoading={getSupportsZ.isLoading}
        filterOptions={{
          status: {
            label: "Status",
            type: FilterType.SELECT,
            options: supportStatusOptions,
          },
          priority: {
            label: "Prioriteit",
            type: FilterType.SELECT,
            options: supportPriorityOptions,
          },
        }}
      />

      <SupportTicketDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSubmit={handleCreateTicket}
        isSubmitting={createSupportZ.isPending}
      />
    </Layout>
  );
};

export default Support;
