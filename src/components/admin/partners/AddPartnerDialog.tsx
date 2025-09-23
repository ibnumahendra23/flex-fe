import React, { useEffect, useMemo, useState } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X } from "lucide-react";
import { DropZoneAlpha } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { appendIfExists } from "@/utils/dataTransform";
import { PartnerRes, PartnerStatus } from "@/zustand/types/partnerT";
import { useCreatePartner, useUpdatePartner } from "@/zustand/hooks/usePartner";
import PhoneNumber from '@/components/ui/phone-number';

interface AddPartnerDialogProps {
  isEdit?: boolean;
  partner?: PartnerRes;
}

type PartnerBenefitForm = {
  name: string;
  server_id?: string;
};

type PartnerForm = {
  name: string;
  description?: string;
  status: PartnerStatus;
  website?: string;
  phone?: string;
  benefits: PartnerBenefitForm[];
  logo: File[];
};

const createDefaultValues = (partner?: PartnerRes): PartnerForm => ({
  name: partner?.name ?? "",
  description: partner?.description ?? "",
  status: partner?.status ?? "active",
  website: partner?.website ?? "",
  phone: partner?.phone ?? "",
  benefits: partner?.benefits?.map((benefit) => ({
    name: benefit.name,
    server_id: benefit.id,
  })) ?? [],
  logo: [],
});

export function AddPartnerDialog({ isEdit, partner }: AddPartnerDialogProps) {
  const createPartnerMutation = useCreatePartner();
  const updatePartnerMutation = useUpdatePartner();

  const [open, setOpen] = useState(false);

  const defaultValues = useMemo(() => createDefaultValues(partner), [partner]);

  const methods = useForm<PartnerForm>({
    defaultValues,
    mode: "onBlur",
  });

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = methods;

  const benefitsFieldArray = useFieldArray({
    control,
    name: "benefits",
  });

  useEffect(() => {
    if (open) {
      reset(createDefaultValues(partner));
    }
  }, [open, partner, reset]);

  const addBenefit = () => {
    benefitsFieldArray.append({ name: "" });
  };

  const removeBenefit = (index: number) => {
    benefitsFieldArray.remove(index);
  };

  const submitDisabled = createPartnerMutation.isPending || updatePartnerMutation.isPending;

  const onSubmit = async (values: PartnerForm) => {
    const formPayload = new FormData();

    appendIfExists(formPayload, "name", values.name);
    appendIfExists(formPayload, "description", values.description);
    appendIfExists(formPayload, "status", values.status);
    appendIfExists(formPayload, "website", values.website);
    appendIfExists(formPayload, "phone", values.phone);

    values.benefits
      .filter((benefit) => benefit.name.trim() !== "")
      .forEach((benefit, index) => {
        appendIfExists(formPayload, `benefits[${index}][name]`, benefit.name);
        appendIfExists(formPayload, `benefits[${index}][id]`, benefit.server_id);
      });

    if (values.logo && values.logo.length > 0) {
      formPayload.append("logo", values.logo[0]);
    }

    try {
      if (isEdit && partner) {
        await updatePartnerMutation.mutateAsync({ id: partner.id, payload: formPayload });
      } else {
        await createPartnerMutation.mutateAsync(formPayload);
        reset(createDefaultValues(undefined));
      }
      setOpen(false);
    } catch (error) {
      // Errors handled by react-query / toast elsewhere
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value && !isEdit) {
          reset(createDefaultValues(undefined));
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          {isEdit ? "Partner Bewerken" : "Partner Toevoegen"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Partner Bewerken" : "Nieuwe Partner Toevoegen"}</DialogTitle>
        </DialogHeader>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
            <input type="hidden" {...methods.register("status")} />

            <div className="space-y-2">
              <Input
                id="partner-name"
                label="Partner Naam"
                placeholder="Bijv. Marketing Bureau XYZ"
                rules={{
                  register: methods.register,
                  name: "name",
                  options: {
                    required: "Partner naam is verplicht",
                    minLength: { value: 3, message: "Minimaal 3 karakters" },
                  },
                  errors,
                }}
              />
            </div>

            <div className="space-y-2">
              <Textarea
                id="partner-description"
                label="Beschrijving"
                placeholder="Beschrijf de services of voordelen van de partner"
                rows={4}
                rules={{
                  register: methods.register,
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
            </div>

            <DropZoneAlpha<PartnerForm>
              label="Logo Upload"
              accept={{ "image/*": [".jpg", ".jpeg", ".png", ".webp"] }}
              maxFiles={1}
              maxSize={2 * 1024 * 1024}
              multiple={false}
              type="agreement"
              rules={{
                name: "logo",
                control: methods.control,
                options: {
                  validate: (files) => {
                    if (isEdit && (!files || files.length === 0) && partner?.logo) {
                      return true;
                    }
                    if (!files || files.length === 0) {
                      return "Logo is verplicht";
                    }
                    return true;
                  },
                },
                errors,
              }}
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Voordelen</Label>
                <Button type="button" variant="outline" size="sm" onClick={addBenefit}>
                  <Plus className="h-4 w-4 mr-2" />
                  Voordeel Toevoegen
                </Button>
              </div>
              <div className="space-y-3">
                {benefitsFieldArray.fields.length > 0 ? (
                  benefitsFieldArray.fields.map((field, index) => (
                    <div key={field.id} className="flex gap-2">
                      <input
                        type="hidden"
                        {...methods.register(`benefits.${index}.server_id` as const)}
                        defaultValue={(field as PartnerBenefitForm).server_id ?? ""}
                      />
                      <Input
                        id={`benefit-${field.id}`}
                        placeholder="Voer een voordeel in..."
                        defaultValue={(field as PartnerBenefitForm).name}
                        rules={{
                          register: methods.register,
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
            </div>

            <div className="space-y-2">
              <Input
                id="partner-website"
                label="Website"
                type="url"
                placeholder="https://"
                rules={{
                  register: methods.register,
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
            </div>

            <div className="space-y-2">
              <PhoneNumber
                id="partner-phone"
                label="Telefoon"
                placeholder="+31 6 12345678"
                rules={{
                  control: methods.control,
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

            <Button type="submit" className="w-full" disabled={submitDisabled}>
              {submitDisabled ? 'Bezig...' : isEdit ? "Partner Bijwerken" : "Partner Toevoegen"}
            </Button>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
