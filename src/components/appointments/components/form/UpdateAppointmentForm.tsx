
import React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AppointmentUpdateReq } from "@/zustand/types/appointmentT";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { CustomerCard } from "@/components/quotes/customer/CustomerCard";
import { AppointmentTypeField } from "./AppointmentTypeField";
import { Input } from "@/components/ui/input";
import PostalCode from "@/components/ui/postal-code";
import { DatePicker } from "../DatePicker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetMyAgendaSettings } from "@/zustand/hooks/useSetting";
import { defaultParams } from "@/zustand/types/apiT";

interface UpdateAppointmentFormProps {
  onSubmit: (data: AppointmentUpdateReq) => Promise<void>;
  isLoading?: boolean;
  isReschedule?: boolean;
}

export const UpdateAppointmentForm: React.FC<UpdateAppointmentFormProps> = ({
  onSubmit,
  isLoading = false,
  isReschedule = false,
}) => {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<AppointmentUpdateReq>();
  const agendaZ = useGetMyAgendaSettings(defaultParams);
  const blocks = agendaZ.data?.result.data ?? [];

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {isReschedule ? (
        <div className="flex items-start gap-4">
          <DatePicker
            name="date"
            control={control}
            rules={{ required: "Datum is verplicht" }}
            containerClassName="w-1/2"
          />

          <div className="grid w-1/2">
            <Controller
              name="company_agenda_id"
              control={control}
              rules={{ required: "Tijdvak is verplicht" }}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecteer tijdvak" />
                  </SelectTrigger>
                  <SelectContent>
                    {blocks.map((block) => (
                      <SelectItem key={block.id} value={block.id}>
                        {block.title} <small>{block.start_time} - {block.end_time}</small>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.company_agenda_id && (
              <p className="text-sm text-red-500 mt-1">{errors.company_agenda_id.message}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">

          <Input
            id="title"
            label="Titel"
            rules={{
              register,
              name: "title",
              options: { required: t('appointment.error.required.title') },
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
          <CustomerCard isCard={false} />
          <PostalCode
            register={register}
            fieldPrefix="address"
            errors={errors}
            control={control}
            watch={watch}
            setValue={setValue}
          />

        </div>
      )}
      <div className="flex justify-end gap-3 pt-4">
        <Button type="submit" loading={isLoading}>Afspraak inplannen</Button>
      </div>
    </form>
  );
};
