import React from "react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/appointments/components/DatePicker";
import { PlusCircle, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFormContext, useFieldArray, Controller } from "react-hook-form";
import { AppointmentReq } from "@/zustand/types/appointmentT";

export const DateRangeField: React.FC<{
  blocks: { id: string; title: string; start_time: string; end_time: string }[];
}> = ({ blocks }) => {
  const { control, formState: { errors }, } = useFormContext<AppointmentReq>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "dates",
  });


  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">Datums en tijdvakken</label>
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-start gap-4">
            <DatePicker
              name={`dates.${index}.date`}
              control={control}
              rules={{ required: "Datum is verplicht" }}
              containerClassName="w-1/2"
            />

            <div className="grid w-1/2">
              <Controller
                name={`dates.${index}.company_agenda_id`}
                control={control}
                rules={{ required: "Tijdvak is verplicht" }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <SelectTrigger className="w-full">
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
    </div>
  );
};
