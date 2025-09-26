import { useEffect, useMemo, useState } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X } from "lucide-react";
import { DropZoneAlpha } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { appendIfExists } from "@/utils/dataTransform";
import { PartnerReq, PartnerRes, PartnerStatus } from "@/zustand/types/partnerT";
import { useCreatePartner, useUpdatePartner } from "@/zustand/hooks/usePartner";
import PhoneNumber from '@/components/ui/phone-number';
import { Dropzone } from '@/components/ui/drop-zone/Dropzone';

interface AddPartnerDialogProps {
  partner?: PartnerRes;
}

type PartnerBenefitForm = {
  name: string;
  server_id?: string;
};


export function AddPartnerDialog({ isEdit, partner }: AddPartnerDialogProps) {

  const [open, setOpen] = useState(false);




  const addBenefit = () => {
    benefitsFieldArray.append({ name: "" });
  };

  const removeBenefit = (index: number) => {
    benefitsFieldArray.remove(index);
  };



  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Partner Bewerken" : "Nieuwe Partner Toevoegen"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <input type="hidden" {...methods.register("status")} />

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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <Dropzone
            previewUrl={partner?.url}
            rules={{
              name: "logo",
              control,
              errors,
            }}
            label="Upload bedrijfslogo"
            multiple={false}
            text="Upload een afbeelding"
            dropText="Sleep hierheen of klik om te uploaden."
          />
          {/* <DropZoneAlpha<PartnerReq>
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
                    if (
                      isEdit &&
                      (!files || (Array.isArray(files) && files.length === 0)) &&
                      partner?.url
                    ) {
                      return true;
                    }
                    if (!files || (Array.isArray(files) && files.length === 0)) {
                      return "Logo is verplicht";
                    }
                    return true;
                  },
                },
                errors,
              }}
            /> */}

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

          <Button type="submit" className="w-full" disabled={submitDisabled}>
            {submitDisabled ? 'Bezig...' : isEdit ? "Partner Bijwerken" : "Partner Toevoegen"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

