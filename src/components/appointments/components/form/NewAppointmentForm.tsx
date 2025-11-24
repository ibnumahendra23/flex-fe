
import React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DateRangeField } from "./DateRangeField";
import { AppointmentReq } from "@/zustand/types/appointmentT";
import { useFormContext } from "react-hook-form";
import { CustomerCard } from "@/components/quotes/customer/CustomerCard";
import { AppointmentTypeField } from "./AppointmentTypeField";
import { Input } from "@/components/ui/input";
import PostalCode from "@/components/ui/postal-code";
import { useGetMyAgendaSettings } from "@/zustand/hooks/useSetting";
import { defaultParams } from "@/zustand/types/apiT";

interface NewAppointmentFormProps {
  onSubmit: (data: AppointmentReq) => Promise<void>;
  isLoading?: boolean;
}

export const NewAppointmentForm: React.FC<NewAppointmentFormProps> = ({
  onSubmit,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<AppointmentReq>();
  const agendaZ = useGetMyAgendaSettings(defaultParams);
  const blocks = agendaZ.data?.result.data ?? [];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Input
            id="title"
            label="Titel"
            placeholder="Voer een titel in..."
            rules={{
              register,
              name: "title",
              options: { required: "Titel is verplicht" },
              errors,
            }}
          />
          <Textarea
            label="Omschrijving"
            placeholder="Voer een omschrijving in..."
            className="min-h-[100px]"
            rules={{
              register,
              name: "description",
              options: {
              },
              errors,
            }}
          />
          <AppointmentTypeField />
          <DateRangeField blocks={blocks} />
        </div>

        <div className="space-y-6">
          <CustomerCard
          // isCard={false}
          />
          {/* <PostalCode
            register={register}
            fieldPrefix="address"
            errors={errors}
            control={control}
            watch={watch}
            setValue={setValue}
          /> */}
        </div>
      </div>

      {/* <RelatedDocumentsField customer={selectedCustomer} /> */}

      <div className="flex justify-end gap-3 pt-4">
        <Button type="submit" loading={isLoading}>Afspraak inplannen</Button>
      </div>
    </form>
  );
};
