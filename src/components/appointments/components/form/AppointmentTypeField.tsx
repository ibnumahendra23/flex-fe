import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { appointmentTypeMap } from "@/zustand/types/appointmentT";
import { useController, useFormContext } from "react-hook-form";

export const AppointmentTypeField = () => {
  const { control } = useFormContext();
  const {
    field,
    fieldState: { error },
  } = useController({
    name: "appointment_type",
    control,
    rules: { required: "Type afspraak is verplicht" },
  });

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Type afspraak</label>
      <Select value={field.value} onValueChange={field.onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Selecteer type" />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(appointmentTypeMap).map(([value, option]) => (
            <SelectItem key={value} value={value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error?.message && (
        <p className="text-sm text-red-500 mt-1">{error.message}</p>
      )}
    </div>
  );
};