import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Layout } from "../layout/Layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { AddPartnerDialog } from "./partners/AddPartnerDialog";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { PartnerReq, PartnerRes } from "@/zustand/types/partnerT";
import { useCreatePartner, useDeletePartner, useGetPartners, useUpdatePartner } from "@/zustand/hooks/usePartner";
import { Search } from "lucide-react";
import { useDebounce } from "use-debounce";
import { appendIfExists } from "@/utils/dataTransform";
import { FormProvider, useForm } from "react-hook-form";

const statusLabels: Record<PartnerRes["status"], string> = {
  active: "Actief",
  inactive: "Inactief",
};

const createDefaultValues = (partner: PartnerRes): PartnerReq => ({
  name: partner?.name ?? "",
  description: partner?.description ?? "",
  status: partner?.status ?? "active",
  website: partner?.website ?? "",
  phone: partner?.phone ?? "",
  benefits: partner?.benefits,
  logo: partner?.url ? [] : [],
});


export function AdminPartnersManagement() {


  const [params, setParams] = useState<ParamGlobal>(defaultParams);
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch] = useDebounce(searchValue, 300);
  const [deleteTarget, setDeleteTarget] = useState<PartnerRes | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<PartnerRes | null>(null);
  const [modal, setModal] = useState({ edit: false });

  const defaultValues = useMemo(() => createDefaultValues(selectedPartner), [selectedPartner]);
  const methods = useForm<PartnerReq>({
    defaultValues,
  });

  const createPartnerMutation = useCreatePartner();
  const updatePartnerMutation = useUpdatePartner();


  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1, search: debouncedSearch }));
  }, [debouncedSearch]);

  const partnersQuery = useGetPartners(true, params);
  const deletePartnerMutation = useDeletePartner();

  const partners = partnersQuery.data?.result.data ?? [];
  const meta = partnersQuery.data?.result.meta;

  const handleParamsChange = useCallback((changed: Partial<ParamGlobal>) => {
    setParams((prev) => ({ ...prev, ...changed }));
  }, []);

  const handleOpenDelete = useCallback((partner: PartnerRes) => {
    setDeleteTarget(partner);
  }, []);

  const handleCloseDelete = useCallback(() => {
    setDeleteTarget(null);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    await deletePartnerMutation.mutateAsync({ id: deleteTarget.id });
    handleCloseDelete();
  }, [deletePartnerMutation, deleteTarget, handleCloseDelete]);

  const columns = useMemo<CustomColumnDef<PartnerRes>[]>(() => [
    {
      accessorKey: "name",
      header: "Partner",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.name}</span>
          <span className="text-xs text-muted-foreground">
            {info.row.original.description ?? "Geen beschrijving"}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "website",
      header: "Website",
      cell: (info) => {
        const website = info.row.original.website;
        if (!website) return "-";
        return (
          <a
            href={website}
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:underline"
          >
            {website}
          </a>
        );
      },
    },
    {
      accessorKey: "phone",
      header: "Telefoon",
      cell: (info) => info.row.original.phone ?? "-",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (info) => (
        <Badge variant={info.row.original.status === "active" ? "success" : "secondary"}>
          {statusLabels[info.row.original.status]}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Acties",
      cell: (info) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() => handleOpenDelete(info.row.original)}
          >
            Verwijderen
          </Button>
        </div>
      ),
    },
  ], [handleOpenDelete]);

  const submitDisabled = createPartnerMutation.isPending || updatePartnerMutation.isPending;

  const onSubmit = async (values: PartnerReq) => {
    const formPayload = new FormData();

    appendIfExists(formPayload, "name", values.name);
    appendIfExists(formPayload, "description", values.description);
    appendIfExists(formPayload, "status", values.status);
    appendIfExists(formPayload, "website", values.website);
    appendIfExists(formPayload, "phone", values.phone);

    if (values.benefits && values.benefits.length > 0) {
      values.benefits.forEach((benefit, index) => {
        appendIfExists(formPayload, `benefits[${index}][name]`, benefit.name);
      });

      if (values.logo && values.logo.length > 0) {
        formPayload.append("logo", values.logo[0]);
      }

      try {
        if (selectedPartner) {
          await updatePartnerMutation.mutateAsync({ id: selectedPartner.id, payload: formPayload });
        } else {
          await createPartnerMutation.mutateAsync(formPayload);
          methods.reset(createDefaultValues());
        }
        setSelectedPartner(null);
        setModal({ edit: false });
      } catch (error) {
        // Errors handled by react-query / toast elsewhere
      }
    };
  }

  const handleEdit = (partner: PartnerRes) => {
    setSelectedPartner(partner);
    methods.reset(createDefaultValues(partner));
    setModal({ edit: true });
  }

  return (
    <Layout>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Partners beheer</h1>
          <p className="text-sm text-muted-foreground">
            Beheer partners, werk gegevens bij en houd het netwerk up-to-date.
          </p>
        </div>
        <AddPartnerDialog />
      </div>

      <TableTanstack
        columns={columns}
        data={partners}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        isLoading={partnersQuery.isLoading}
        onEdit={ }
        filterOptions={{
          status: {
            label: "Status",
            type: FilterType.SELECT,
            options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
          },
        }}
      />
      <FormProvider {...methods}>
        <AddPartnerDialog
          open={modal.edit}
          onOpenChange={(prev) => {
            if (!prev) {
              setSelectedPartner(null);
              methods.reset(createDefaultValues());
            }
            setModal({ edit: prev });
          }}
          onSubmit={onSubmit}
          partner={info.row.original} />
      </FormProvider>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        loading={deletePartnerMutation.isPending}
        title="Partner verwijderen"
        description={deleteTarget ? `Weet je zeker dat je ${deleteTarget.name} wilt verwijderen?` : undefined}
      />
    </Layout >
  );
}
