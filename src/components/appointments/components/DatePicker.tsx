import { format } from "date-fns";
import { nl } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/utils/format";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useController, Control, Path, FieldValues } from "react-hook-form";
import { useState } from "react";

interface DatePickerProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  rules?: {
    required?: string;
    validate?: (value: unknown) => boolean | string;
  };
  label?: string;
  mode?: "single" | "range";
  containerClassName?: string;
}

export function DatePicker<T extends FieldValues>({ name, control, label, rules, containerClassName }: DatePickerProps<T>) {
  const {
    field: { value, onChange },
    fieldState: { error },
  } = useController<T>({ name, control, rules });

  const [open, setOpen] = useState(false);

  const renderDateLabel = () => {
    const isDate = (val: unknown): val is Date => val instanceof Date;
    if (!value || !isDate(value)) return "Selecteer een datum";
    return format(value, "EEEE d MMMM yyyy", { locale: nl });
  };

  return (
    <div className={cn("flex flex-col space-y-1", containerClassName)}>
      {label && <label className="text-sm font-medium">{label}</label>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {renderDateLabel()}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 z-50" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={(val) => {
              onChange(val);
              setOpen(false);
            }}
            locale={nl}
          />
        </PopoverContent>
      </Popover>
      {error?.message && <p className="text-sm text-red-500">{error.message}</p>}
    </div>
  );
}