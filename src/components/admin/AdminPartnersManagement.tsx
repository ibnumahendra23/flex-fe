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
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { PartnerBenefit, PartnerReq, PartnerRes, PartnerStatus } from "@/zustand/types/partnerT";
import {
  useCreatePartner,
  useDeletePartner,
  useGetPartner,
  useGetPartners,
  useUpdatePartner,
} from "@/zustand/hooks/usePartner";
import { Search } from "lucide-react";
import { useDebounce } from "use-debounce";
import { FormProvider, useFieldArray, useForm, useFormContext } from "react-hook-form";
import { Dropzone } from "@/components/ui/drop-zone/Dropzone";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X } from "lucide-react";
import PhoneNumber from "@/components/ui/phone-number";
import { appendIfExists } from "@/utils/dataTransform";
import { mapApiErrorsToForm } from "@/utils/mapApiErrorsToForm";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const defaultParams: ParamGlobal = {
  page: 1,
  per_page: 10,
  search: "",
  filters: {},
  sorts: {},
};

const statusLabels: Record<PartnerStatus, string> = {
  active: "Actief",
  inactive: "Inactief",
};

type PartnerBenefitForm = PartnerBenefit & { server_id?: string };

type PartnerFormValues = PartnerReq & {
  id?: string;
  benefits: PartnerBenefitForm[];
  logo?: File[];
};

const defaultPartnerForm: PartnerFormValues = {
  name: "",
  description: "",
  status: "active",
  website: "",
  phone: "",
  benefits: [],
  logo: [],
};

const PartnerDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: PartnerFormValues) => Promise<void>;
  isEdit: boolean;
  loading: boolean;
  existingLogo?: string;
}> = ({ open, onOpenChange, onSubmit, isEdit, loading, existingLogo }) => {
  const methods = useFormContext<PartnerFormValues>();
  const {
    control,
    handleSubmit,
    register,
    formState: { errors },
  } = methods;

  const benefitsFieldArray = useFieldArray({ control, name: "benefits" });

  const addBenefit = () => benefitsFieldArray.append({ name: "" });
  const removeBenefit = (index: number) => benefitsFieldArray.remove(index);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Partner bijwerken" : "Nieuwe partner"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register("status")} />

          <Input
            label="Partner naam"
            placeholder="Bijv. Marketing Bureau XYZ"
            rules={{
              register,
              name: "name",
              options: {
                required: "Partner naam is verplicht",
                minLength: { value: 3, message: "Minimaal 3 karakters" },
              },
              errors,
            }}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Website"
              placeholder="https://"
              rules={{
                register,
                name: "website",
                options: {
                  pattern: {
                    value: /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[^\s]*)?$/i,
                    message: "Voer een geldige url in",
                  },
                },
                errors,
              }}
            />

            <PhoneNumber
              label="Telefoon"
              placeholder="+31 6 12345678"
              rules={{
                control,
                name: "phone",
                options: {
                  required: "Telefoon is verplicht",
                  pattern: {
                    value: /^\+?[0-9\s-]{6,20}$/,
                    message: "Voer een geldig telefoonnummer in",
                  },
                },
                errors,
              }}
            />
          </div>

          <Textarea
            label="Beschrijving"
            placeholder="Beschrijf de services of voordelen van de partner"
            rows={4}
            rules={{
              register,
              name: "description",
              options: {
                maxLength: {
                  value: 500,
                  message: "Maximaal 500 karakters",
                },
              },
              errors,
            }}
          />

          <Dropzone
            previewUrl={existingLogo}
            rules={{
              name: "logo",
              control,
              options: {
                validate: (value: File | File[] | undefined) => {
                  const files = Array.isArray(value) ? value : value ? [value] : [];
                  if (!isEdit && !existingLogo && files.length === 0) {
                    return "Logo is verplicht";
                  }
                  return true;
                },
              },
              errors,
            }}
            label="Upload bedrijfslogo"
            multiple={false}
            text="Upload een afbeelding"
            dropText="Sleep hierheen of klik om te uploaden."
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Voordelen</Label>
              <Button type="button" variant="outline" size="sm" onClick={addBenefit}>
                <Plus className="h-4 w-4 mr-2" />
                Voordeel toevoegen
              </Button>
            </div>

            {benefitsFieldArray.fields.length > 0 ? (
              benefitsFieldArray.fields.map((field, index) => (
                <div key={field.id} className="flex gap-2">
                  <Input
                    placeholder="Voer een voordeel in"
                    defaultValue={(field as PartnerBenefitForm).name}
                    rules={{
                      register,
                      name: `benefits.${index}.name` as const,
                      options: {
                        required: "Voordeel is verplicht",
                      },
                      errors,
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeBenefit(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Voeg optionele voordelen toe voor deze partner.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Bezig..." : isEdit ? "Partner bijwerken" : "Partner toevoegen"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export function AdminPartnersManagement() {
  const [params, setParams] = useState<ParamGlobal>(defaultParams);
  const [searchValue, setSearchValue] = useState("");
  const [deleteTargets, setDeleteTargets] = useState<PartnerRes[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [existingLogo, setExistingLogo] = useState<string | undefined>();

  const [debouncedSearch] = useDebounce(searchValue, 300);

  const methods = useForm<PartnerFormValues>({
    defaultValues: defaultPartnerForm,
  });

  const partnersQuery = useGetPartners(true, params);
  const getPartnerDetailZ = useGetPartner(editingPartnerId ?? "");
  const createPartnerZ = useCreatePartner();
  const updatePartnerZ = useUpdatePartner();
  const deletePartnerZ = useDeletePartner();

  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1, search: debouncedSearch }));
  }, [debouncedSearch]);

  useEffect(() => {
    if (dialogOpen && editingPartnerId && getPartnerDetailZ.isSuccess) {
      const data = getPartnerDetailZ.data.result;
      methods.reset({
        id: data.id,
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

  const partners = partnersQuery.data?.result.data ?? [];
  const meta = partnersQuery.data?.result.meta;

  const handleParamsChange = useCallback((changed: Partial<ParamGlobal>) => {
    setParams((prev) => ({ ...prev, ...changed }));
  }, []);

  const handleCreate = useCallback(() => {
    setEditingPartnerId(null);
    setExistingLogo(undefined);
    methods.reset(defaultPartnerForm);
    setDialogOpen(true);
  }, [methods]);

  const handleEdit = (partner: PartnerRes) => {
    setEditingPartnerId(partner.id);
    setDialogOpen(true);
  };

  const handleDeleteSingle = useCallback((partner: PartnerRes) => {
    setDeleteTargets([partner]);
  }, []);

  const handleDeleteSelection = useCallback((rows: PartnerRes[]) => {
    setDeleteTargets(rows);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    for (const partner of deleteTargets) {
      if (partner.id) {
        await deletePartnerZ.mutateAsync({ id: partner.id });
      }
    }
    setDeleteTargets([]);
  }, [deleteTargets, deletePartnerZ]);

  const handleDialogSubmit = useCallback(async (values: PartnerFormValues) => {
    const formData = new FormData();

    appendIfExists(formData, "name", values.name);
    appendIfExists(formData, "description", values.description);
    appendIfExists(formData, "status", values.status);
    appendIfExists(formData, "website", values.website);
    appendIfExists(formData, "phone", values.phone);

    values.benefits
      .filter((benefit) => benefit.name.trim() !== "")
      .forEach((benefit, index) => {
        appendIfExists(formData, `benefits[${index}][name]`, benefit.name);
      });

    const logoFiles = Array.isArray(values.logo) ? values.logo : values.logo ? [values.logo] : [];
    if (logoFiles.length > 0) {
      formData.append("logo", logoFiles[0]);
    }

    try {
      if (values.id) {
        appendIfExists(formData, "_method", "patch");
        if (existingLogo) {
          formData.append("url", getPartnerDetailZ?.data?.result.url || "");
        }
        await updatePartnerZ.mutateAsync({ id: values.id, payload: formData });
      } else {

        await createPartnerZ.mutateAsync(formData);
      }

      setDialogOpen(false);
    } catch (error) {
      // errors handled via mapApiErrorsToForm effect
    }
  }, [createPartnerZ, updatePartnerZ]);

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
  ], []);

  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">Partners beheer</h1>
            <p className="text-sm text-muted-foreground">
              Beheer partners, werk gegevens bij en houd het netwerk up-to-date.
            </p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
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
          onDelete={handleDeleteSelection}
          onEdit={handleEdit}
          filterOptions={{
            status: {
              label: "Status",
              type: FilterType.SELECT,
              options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
            },
          }}
        />
      </div>

      <FormProvider {...methods}>
        <PartnerDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSubmit={handleDialogSubmit}
          isEdit={Boolean(editingPartnerId)}
          loading={createPartnerZ.isPending || updatePartnerZ.isPending || getPartnerDetailZ.isLoading}
          existingLogo={existingLogo}
        />
      </FormProvider>

      <ConfirmDialog
        open={deleteTargets.length > 0}
        onCancel={() => setDeleteTargets([])}
        onConfirm={handleConfirmDelete}
        loading={deletePartnerZ.isPending}
        title={deleteTargets.length > 1 ? "Partners verwijderen" : "Partner verwijderen"}
        description={deleteTargets.length === 1 ? `Weet je zeker dat je ${deleteTargets[0].name} wilt verwijderen?` : "Weet je zeker dat je de geselecteerde partners wilt verwijderen?"}
      />
    </Layout>
  );
}
