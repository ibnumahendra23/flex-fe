import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import PhoneNumber from "@/components/ui/phone-number";
import PostalCode from "@/components/ui/postal-code";
import { useTranslation } from "react-i18next";
import { Mail, UserIcon } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { useCreateLead, useUpdateLead } from "@/zustand/hooks/useLead";
import { LeadReq } from "@/zustand/types/leadT";

interface CreateLeadFormProps {
  onCancel: () => void;
  leadId: string;
  onSubmit: (data: LeadReq) => Promise<void>;
}

export const CreateLeadForm: React.FC<CreateLeadFormProps> = ({
  onCancel,
  leadId,
  onSubmit,
}) => {
  const createLeadZ = useCreateLead();
  const updateLeadZ = useUpdateLead();

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<LeadReq>();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Naam"
        placeholder="Voer de naam van de lead in"
        id="name"
        type="text"
        icon={<UserIcon className="h-5 w-5 " />}
        rules={{
          register,
          name: "name",
          options: {
            required: "Naam is verplicht",
          },
          errors,
        }}
      />

      <Input
        label="Email"
        placeholder="Voer het emailadres van de lead in"
        id={'email'}
        type="email"
        icon={<Mail className="h-5 w-5 " />}
        rules={{
          register,
          name: "email",
          options: {
            required: "Email is verplicht",
          },
          errors,
        }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <PhoneNumber
          label="Telefoonnummer"
          rules={{
            control,
            name: "phone",
            options: {
              required: "Telefoonnummer is verplicht",
            },
            errors,
          }}
        />
        <Input
          label="Bron"
          placeholder="Voer de bron van de lead in"
          id={'source'}
          type="text"
          icon={<Mail className="h-5 w-5 " />}
          rules={{
            register,
            name: "source",
            options: {
              required: "Bron is verplicht",
            },
            errors,
          }}
        />
      </div>

      <PostalCode
        register={register}
        fieldPrefix="address"
        errors={errors}
        control={control}
        watch={watch}
        setValue={setValue}
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" type="button" onClick={onCancel}>
          Annuleren
        </Button>
        <Button type="submit"
          loading={leadId ? updateLeadZ.isPending : createLeadZ.isPending}
        >
          {leadId ? "Lead Bijwerken" : "Lead Toevoegen"}
        </Button>
      </div>
    </form>
  );
};
