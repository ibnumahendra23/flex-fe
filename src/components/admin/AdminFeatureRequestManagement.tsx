import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import {
  useDeleteAdminFeatureRequests,
  useGetAdminFeatureRequests,
} from "@/zustand/hooks/useAdminFeatureRequest";
import { AdminFeatureRequestRes } from "@/zustand/types/adminFeatureRequestT";
import { Layout } from "@/components/layout/Layout";
import { formatIsoToDate } from "@/utils/format";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { AdminFeatureRequestPriorityBadge, AdminFeatureRequestStatusBadge } from "./feature-requests/FeatureRequestBadges";

const statusFilterOptions = [
  { value: "pending", label: "In afwachting" },
  { value: "in_progress", label: "In ontwikkeling" },
  { value: "completed", label: "Afgerond" },
  { value: "rejected", label: "Afgewezen" },
];

const priorityFilterOptions = [
  { value: "low", label: "Laag" },
  { value: "medium", label: "Normaal" },
  { value: "high", label: "Hoog" },
  { value: "urgent", label: "Urgent" },
];

export function AdminFeatureRequestManagement() {
  const navigate = useNavigate();
  const [params, setParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 10 });
  const [confirmState, setConfirmState] = useState<{ open: boolean; ids: string[] }>({ open: false, ids: [] });

  const getAdminFeatureRequestsZ = useGetAdminFeatureRequests(params);
  const deleteAdminFeatureRequestsZ = useDeleteAdminFeatureRequests();

  const data = getAdminFeatureRequestsZ.data?.result.data ?? [];
  const meta = getAdminFeatureRequestsZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<AdminFeatureRequestRes>[]>(() => [
    {
      accessorKey: "title",
      header: "Titel",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (info) => <AdminFeatureRequestStatusBadge status={info.row.original.status} />,
      size: 140,
    },
    {
      accessorKey: "priority",
      header: "Prioriteit",
      cell: (info) => <AdminFeatureRequestPriorityBadge priority={info.row.original.priority} />,
      size: 140,
    },
    {
      accessorKey: "created_at",
      header: "Aangemaakt",
      cell: (info) => formatIsoToDate(info.getValue<string>()),
      size: 150,
    },
    {
      accessorKey: "updated_at",
      header: "Laatst bijgewerkt",
      cell: (info) => formatIsoToDate(info.getValue<string>()),
      size: 150,
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleShow = useCallback((row: AdminFeatureRequestRes) => {
    navigate(`/feature-requests/${row.id}`);
  }, [navigate]);

  const handleDelete = useCallback((rows: AdminFeatureRequestRes[]) => {
    const ids = rows.map((row) => row.id).filter(Boolean);
    if (!ids.length) return;
    setConfirmState({ open: true, ids });
  }, []);

  const onConfirmDelete = useCallback(async () => {
    const ids = confirmState.ids;
    if (!ids.length) return;
    try {
      await deleteAdminFeatureRequestsZ.mutateAsync({ ids });
    } finally {
      setConfirmState({ open: false, ids: [] });
    }
  }, [confirmState.ids, deleteAdminFeatureRequestsZ]);

  return (
    <Layout>
      <div className="mb-6 flex flex-col gap-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Feature requests</h1>
          <p className="text-sm text-muted-foreground">
            Beheer alle aangevraagde features en volg hun voortgang.
          </p>
        </div>
      </div>

      <TableTanstack
        columns={columns}
        data={data}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        onShow={handleShow}
        onDelete={handleDelete}
        isLoading={getAdminFeatureRequestsZ.isLoading}
        isLoadingAction={deleteAdminFeatureRequestsZ.isPending}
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

      <ConfirmDialog
        open={confirmState.open}
        onCancel={() => setConfirmState({ open: false, ids: [] })}
        onConfirm={onConfirmDelete}
        loading={deleteAdminFeatureRequestsZ.isPending}
        title="Verwijder feature request(s)"
        description="Weet je zeker dat je de geselecteerde feature request(s) wilt verwijderen? Deze actie kan niet ongedaan gemaakt worden."
        isConfirm={false}
      />
    </Layout>
  );
}
