import React from "react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/appointments/components/DatePicker";
import { PlusCircle, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFormContext, useFieldArray, Controller } from "react-hook-form";
import { AppointmentReq } from "@/zustand/types/appointmentT";
import { useGetMyAgendaSettings } from "@/zustand/hooks/useSetting";
import { defaultParams } from "@/zustand/types/apiT";


export const DateRangeField: React.FC = () => {
  const { control, getValues, formState: { errors }, } = useFormContext<AppointmentReq>();

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: "dates",
    // rules: {
    //   minLength: 1,
    //   validate: (value) => value.every((item) => item.date && item.time),
    // },
  });

  const agendaZ = useGetMyAgendaSettings(defaultParams);
  const blocks = agendaZ.data?.result.data ?? [];

  // const handleTimeBlockChange = (index: number, blockId: string) => {
  //   const current = getValues(`dates.${index}`);
  //   update(index, { ...current, time: blockId });
  // };

  return (
    <div className="space-y-4">
      <label className="text-sm font-medium">Datums en tijdvakken</label>

      {fields.map((field, index) => (
        <div key={field.id} className="flex items-start gap-4">

          <DatePicker
            name={`dates.${index}.date`}
            control={control}
            rules={{ required: "Datum is verplicht" }}
          />

          <div className="grid w-full">
            <Controller
              name={`dates.${index}.company_agenda_id`}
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
            {errors.dates?.[index]?.company_agenda_id && (
              <p className="text-sm text-red-500 mt-1">{errors.dates[index]?.company_agenda_id?.message}</p>
            )}
          </div>

          {fields.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(index)}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={() => append({
          date: "",
          // time: "",
          company_agenda_id: null,
          company_team_id: null
        })}
        className="w-full"
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Extra datum toevoegen
      </Button>
    </div>
  );
};