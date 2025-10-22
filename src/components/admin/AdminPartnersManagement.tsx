import { useCallback, useEffect, useMemo, useState } from "react";
import { Layout } from "../layout/Layout";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { PartnerReq, PartnerRes, partnerStatusMap } from "@/zustand/types/partnerT";
import {
  useCreatePartner,
  useDeletePartner,
  useGetPartner,
  useGetPartners,
  useUpdatePartner,
} from "@/zustand/hooks/usePartner";
import { FormProvider, useForm } from "react-hook-form";
import { PlusCircle } from "lucide-react";
import { appendIfExists } from "@/utils/dataTransform";
import { mapApiErrorsToForm } from "@/utils/mapApiErrorsToForm";
import PartnerDialog from "./partners/PartnerDialog";

const defaultPartnerForm: PartnerReq = {
  name: "",
  description: "",
  status: "active",
  website: "",
  phone: "",
  benefits: [],
  logo: [],
};

export function AdminPartnersManagement() {
  const [params, setParams] = useState<ParamGlobal>(defaultParams);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [existingLogo, setExistingLogo] = useState<string | undefined>();

  const methods = useForm<PartnerReq>({
    defaultValues: defaultPartnerForm,
  });

  const partnersQuery = useGetPartners(true, params);
  const getPartnerDetailZ = useGetPartner(editingPartnerId ?? "");
  const createPartnerZ = useCreatePartner();
  const updatePartnerZ = useUpdatePartner();
  const deletePartnerZ = useDeletePartner();

  const partners = partnersQuery.data?.result.data ?? [];
  const meta = partnersQuery.data?.result.meta;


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
          {partnerStatusMap[info.row.original.status].label}
        </Badge>
      ),
    },
  ], []);

  const handleCreate = () => {
    setEditingPartnerId(null);
    setExistingLogo(undefined);
    methods.reset(defaultPartnerForm);
    setDialogOpen(true);
  };

  const handleStore = async (values: PartnerReq) => {
    const formData = new FormData();

    appendIfExists(formData, "name", values.name);
    appendIfExists(formData, "description", values.description);
    appendIfExists(formData, "status", values.status);
    appendIfExists(formData, "website", values.website);
    appendIfExists(formData, "phone", values.phone);

    if (values.benefits) {
      values.benefits
        .filter((benefit) => benefit.name.trim() !== "")
        .forEach((benefit, index) => {
          appendIfExists(formData, `benefits[${index}][name]`, benefit.name);
        });
    }

    const logoFiles = Array.isArray(values.logo) ? values.logo : values.logo ? [values.logo] : [];
    if (logoFiles.length > 0) {
      formData.append("logo", logoFiles[0]);
    }

    try {
      if (editingPartnerId) {
        appendIfExists(formData, "_method", "patch");
        if (existingLogo) {
          formData.append("url", getPartnerDetailZ?.data?.result.url || "");
        }
        await updatePartnerZ.mutateAsync({ id: editingPartnerId, payload: formData });
      } else {

        await createPartnerZ.mutateAsync(formData);
      }

      setDialogOpen(false);
    } catch (error) {
      // errors handled via mapApiErrorsToForm effect
    }
  };

  const handleEdit = (partner: PartnerRes) => {
    setEditingPartnerId(partner.id);
    setDialogOpen(true);
  };

  const handleDelete = async (ids: PartnerRes[]) => {
    const partnerIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    try {
      await deletePartnerZ.mutateAsync({ ids: partnerIds, force: false });
      setEditingPartnerId("");
    } catch (error) {
      throw new Error("Failed to delete partner: " + error);
    }

  };

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams(prev => ({ ...prev, ...changed })),
    [setParams]
  );

  const statusFilterOptions = Object.entries(partnerStatusMap).map(
    ([value, { label }]) => ({ value, label })
  );

  useEffect(() => {
    if (dialogOpen && editingPartnerId && getPartnerDetailZ.isSuccess) {
      const data = getPartnerDetailZ.data.result;
      methods.reset({
        name: data.name,
        description: data.description ?? "",
        status: data.status,
        website: data.website ?? "",
        phone: data.phone ?? "",
        benefits: data.benefits?.map((benefit) => ({
          name: benefit.name,
        })) ?? [],
        logo: [],
      });
      setExistingLogo(data.url ?? undefined);
    }
  }, [dialogOpen, editingPartnerId, getPartnerDetailZ.isSuccess, getPartnerDetailZ.data, methods]);

  useEffect(() => {
    if (!dialogOpen) {
      setEditingPartnerId(null);
      setExistingLogo(undefined);
      methods.reset(defaultPartnerForm);
    }
  }, [dialogOpen, methods]);

  useEffect(() => {
    if (createPartnerZ.isError) {
      mapApiErrorsToForm(createPartnerZ.error.errors, methods.setError);
    }
  }, [createPartnerZ.isError, createPartnerZ.error, methods.setError]);

  useEffect(() => {
    if (updatePartnerZ.isError) {
      mapApiErrorsToForm(updatePartnerZ.error.errors, methods.setError);
    }
  }, [updatePartnerZ.isError, updatePartnerZ.error, methods.setError]);

  return (
    <Layout>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">Partners beheer</h1>
          <p className="text-muted-foreground">
            Beheer partners, werk gegevens bij en houd het netwerk up-to-date.
          </p>
        </div>
        <Button onClick={handleCreate}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Partner toevoegen
        </Button>
      </div>

      <TableTanstack
        columns={columns}
        data={partners}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        isLoading={partnersQuery.isLoading}
        onDelete={handleDelete}
        onEdit={handleEdit}
        filterOptions={{
          status: {
            label: "Status",
            type: FilterType.SELECT,
            options: statusFilterOptions,
          },
        }}
      />

      <FormProvider {...methods}>
        <PartnerDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSubmit={handleStore}
          isEdit={Boolean(editingPartnerId)}
          loading={createPartnerZ.isPending || updatePartnerZ.isPending || getPartnerDetailZ.isLoading}
          existingLogo={existingLogo}
        />
      </FormProvider>
    </Layout>
  );
}
