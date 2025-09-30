
import { useCallback, useMemo, useState } from "react";
import { ParamGlobal, FilterType } from "@/zustand/types/apiT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { useAddAdminMemberPeriod, useGetAdminMembers, useUpdateAdminMemberStatus } from "@/zustand/hooks/useAdminMember";
import { AdminMemberRes, AdminMemberStatus } from "@/zustand/types/adminMemberT";
import { MemberStatusDialog, MemberStatusFormValues } from "./members/MemberStatusDialog";
import { MemberPeriodDialog, MemberPeriodFormValues } from "./members/MemberPeriodDialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";
import { Layout } from "../layout/Layout";
import { formatIsoToDate } from "@/utils/format";
import MemberBadgeStatus from "./members/MemberBadgeStatus";
import { appendIfExists } from "@/utils/dataTransform";

const defaultParams: ParamGlobal = {
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
};

const memberStatusLabels: Record<AdminMemberStatus, string> = {
    active: "Actief",
    inactive: "Inactief",
    suspended: "Geblokkeerd",
};

export function AdminMembersManagement() {
    const [params, setParams] = useState<ParamGlobal>(defaultParams);

    const [statusDialogOpen, setStatusDialogOpen] = useState(false);
    const [periodDialogOpen, setPeriodDialogOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState<AdminMemberRes | undefined>(undefined);

    const membersQuery = useGetAdminMembers(params);
    const updateStatusMutation = useUpdateAdminMemberStatus();
    const addPeriodMutation = useAddAdminMemberPeriod();

    const data = membersQuery.data?.result.data ?? [];
    const meta = membersQuery.data?.result.meta;

    const columns = useMemo<CustomColumnDef<AdminMemberRes>[]>(() => [
        {
            accessorKey: "users",
            header: "Contactpersoon",
            cell: (info) => (
                <div className="flex flex-col">
                    <span className="font-medium">{info.row.original.users[0]?.name}</span>
                    <span className="text-sm text-muted-foreground">{info.row.original.users[0]?.email}</span>
                </div>
            ),
        },
        {
            accessorKey: "name",
            header: "Bedrijf",
            cell: (info) => (
                <div className="flex flex-col">
                    <span className="font-medium">{info.row.original.name}</span>
                    <span className="text-sm text-muted-foreground">{info.row.original.email}</span>
                </div>
            ),
        },
        {
            accessorKey: "subscription",
            header: "Abonnement",
            cell: (info) => {
                const subscription = info.row.original.package;
                if (!subscription) return "-";
                return (
                    <span>{subscription.name ?? "Onbekend"}</span>
                );
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: (info) => <MemberBadgeStatus type={info.row.original.status} />,
        },
        {
            accessorKey: "created_at",
            header: "Geregistreerd",
            cell: (info) => formatIsoToDate(info.row.original.created_at),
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
                                setSelectedMember(info.row.original);
                                setStatusDialogOpen(true);
                            }}
                        >
                            Status bijwerken
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={() => {
                                setSelectedMember(info.row.original);
                                setPeriodDialogOpen(true);
                            }}
                        >
                            Gratis periode toevoegen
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

    const handleStatusSubmit = useCallback(async (values: MemberStatusFormValues) => {
        if (!selectedMember) return;
        const formData = new FormData();
        appendIfExists(formData, "_method", "PUT");
        appendIfExists(formData, "status", values.status);
        appendIfExists(formData, "note", values.note);

        await updateStatusMutation.mutateAsync({ id: selectedMember.id, formData });
        setStatusDialogOpen(false);
    }, [selectedMember, updateStatusMutation]);

    const handlePeriodSubmit = useCallback(async (values: MemberPeriodFormValues) => {
        if (!selectedMember) return;
        const formData = new FormData();
        appendIfExists(formData, "_method", "PUT");
        appendIfExists(formData, "month", values.month);

        await addPeriodMutation.mutateAsync({ id: selectedMember.id, formData });
        setPeriodDialogOpen(false);
    }, [selectedMember, addPeriodMutation]);

    return (
        <Layout>
            <div className="flex-1">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    Ledenbeheer
                </h1>
                <p className="text-muted-foreground">
                    Beheer en monitor alle partners en hun activiteiten
                </p>
            </div>
            <TableTanstack
                columns={columns}
                data={data}
                meta={meta}
                params={params}
                onParamsChange={handleParamsChange}
                isLoading={membersQuery.isLoading}
                filterOptions={{
                    status: {
                        label: "Status",
                        type: FilterType.SELECT,
                        options: Object.entries(memberStatusLabels).map(([value, label]) => ({ value, label })),
                    },
                }}
            />

            <MemberStatusDialog
                member={selectedMember}
                open={statusDialogOpen}
                onOpenChange={setStatusDialogOpen}
                onSubmit={handleStatusSubmit}
                isSubmitting={updateStatusMutation.isPending}
            />

            <MemberPeriodDialog
                member={selectedMember}
                open={periodDialogOpen}
                onOpenChange={setPeriodDialogOpen}
                onSubmit={handlePeriodSubmit}
                isSubmitting={addPeriodMutation.isPending}
            />
        </Layout>
    );
}
