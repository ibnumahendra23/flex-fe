
import React, { useCallback, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HeadphonesIcon, Plus, EllipsisVertical } from "lucide-react";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import {
  useCreateAdminSupport,
  useGetAdminSupports,
  useUpdateAdminSupport,
  useCreateAdminSupportMessage,
} from "@/zustand/hooks/useAdminSupport";
import { AdminSupportMessageReq, AdminSupportTicketReq, AdminSupportTicketRes } from "@/zustand/types/adminSupportT";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SupportTicketDialog } from "./support/SupportTicketDialog";
import { SupportStatusDialog, SupportStatusFormValues } from "./support/SupportStatusDialog";
import { Layout } from "../layout/Layout";

const defaultParams: ParamGlobal = {
  page: 1,
  per_page: 10,
  search: "",
  filters: {},
  sorts: {},
};

const statusLabels: Record<string, string> = {
  open: "Open",
  in_progress: "In behandeling",
  waiting_for_customer: "Wachten op klant",
  waiting_for_staff: "Wachten op support",
  resolved: "Opgelost",
  closed: "Gesloten",
};

const priorityLabels: Record<string, string> = {
  low: "Laag",
  medium: "Normaal",
  high: "Hoog",
  urgent: "Urgent",
};

export function AdminSupportManagement() {
  const [params, setParams] = useState<ParamGlobal>(defaultParams);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<AdminSupportTicketRes | undefined>(undefined);

  const supportsQuery = useGetAdminSupports(params);
  const createSupportMutation = useCreateAdminSupport();
  const updateSupportMutation = useUpdateAdminSupport();
  const createMessageMutation = useCreateAdminSupportMessage();

  const data = supportsQuery.data?.result.data ?? [];
  const meta = supportsQuery.data?.result.meta;

  const columns = useMemo<CustomColumnDef<AdminSupportTicketRes>[]>(() => [
    {
      accessorKey: "subject",
      header: "Onderwerp",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.subject}</span>
          <span className="text-xs text-muted-foreground">{info.row.original.company_id ?? "Onbekend bedrijf"}</span>
        </div>
      ),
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
        <Badge variant={info.row.original.priority === "urgent" ? "destructive" : "secondary"}>
          {priorityLabels[info.row.original.priority ?? "medium"] ?? info.row.original.priority}
        </Badge>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (info) => (
        <Badge>
          {statusLabels[info.row.original.status] ?? info.row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: "created_at",
      header: "Aangemaakt",
      cell: (info) => format(new Date(info.row.original.created_at), "dd-MM-yyyy"),
    },
    {
      id: "actions",
      header: "Acties",
      cell: (info) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <EllipsisVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => {
                setSelectedTicket(info.row.original);
                setStatusDialogOpen(true);
              }}
            >
              Status bijwerken
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleCreateTicket = useCallback(async (values: AdminSupportTicketReq) => {
    await createSupportMutation.mutateAsync(values);
    setCreateDialogOpen(false);
  }, [createSupportMutation]);

  const handleStatusSubmit = useCallback(async (values: SupportStatusFormValues, note?: AdminSupportMessageReq) => {
    if (!selectedTicket) return;
    await updateSupportMutation.mutateAsync({
      id: selectedTicket.id,
      payload: { status: values.status, priority: values.priority },
    });

    if (note?.message) {
      await createMessageMutation.mutateAsync({ id: selectedTicket.id, payload: { message: note.message } });
    }

    setStatusDialogOpen(false);
  }, [selectedTicket, updateSupportMutation, createMessageMutation]);

  return (
    <Layout>
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <HeadphonesIcon className="h-5 w-5" />
            Support tickets
          </CardTitle>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nieuw ticket
          </Button>
        </CardHeader>
        <CardContent>
          <TableTanstack
            columns={columns}
            data={data}
            meta={meta}
            params={params}
            onParamsChange={handleParamsChange}
            isLoading={supportsQuery.isLoading}
            filterOptions={{
              status: {
                label: "Status",
                type: FilterType.SELECT,
                options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
              },
              priority: {
                label: "Prioriteit",
                type: FilterType.SELECT,
                options: Object.entries(priorityLabels).map(([value, label]) => ({ value, label })),
              },
            }}
          />
        </CardContent>

        <SupportTicketDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onSubmit={handleCreateTicket}
          isSubmitting={createSupportMutation.isPending}
        />

        <SupportStatusDialog
          ticket={selectedTicket}
          open={statusDialogOpen}
          onOpenChange={setStatusDialogOpen}
          onSubmit={handleStatusSubmit}
          isSubmitting={updateSupportMutation.isPending || createMessageMutation.isPending}
        />
      </Card>
    </Layout>
  );
}
