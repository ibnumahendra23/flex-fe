import React, { FormEventHandler, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFormContext } from "react-hook-form";
import { Option } from "@/components/ui/react-select/select-search-async-creatable";
import { SelectSearchAsync } from "@/components/ui/react-select/select-search-async";
import { getAppointmentsService } from "@/zustand/services/appointmentService";
import { AppointmentRawSlot } from "@/zustand/types/appointmentT";
import { ProjectAppointmentReq } from "@/zustand/types/projectT";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";

interface AppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  handleStore: FormEventHandler<HTMLFormElement>;
}

const buildAppointmentOptions = (slots: AppointmentRawSlot[]): Option[] => {
  const seen = new Set<string>();
  const options: Option[] = [];

  const safeFormatDate = (value?: string) => {
    if (!value) return "";
    try {
      return format(parseISO(value), "d MMM yyyy", { locale: nl });
    } catch {
      return value;
    }
  };

  slots.forEach((slot) => {
    slot.slot_date.forEach((dateSlot) => {
      const dateLabel = safeFormatDate(dateSlot.date);

      dateSlot.slot_times.forEach((timeSlot) => {
        const startTime = timeSlot.time?.start_time?.slice(0, 5) ?? "--:--";
        const endTime = timeSlot.time?.end_time?.slice(0, 5) ?? "--:--";

        timeSlot.appointments.forEach((appointment) => {
          if (seen.has(appointment.id)) return;

          const labelParts = [appointment.title, dateLabel, `${startTime}-${endTime}`].filter(Boolean);

          options.push({
            value: appointment.id,
            label: labelParts.join(" • "),
          });

          seen.add(appointment.id);
        });
      });
    });
  });

  return options;
};

export const AppointmentDialog: React.FC<AppointmentDialogProps> = ({
  open,
  onOpenChange,
  handleStore,
}) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<ProjectAppointmentReq>();

  const [defaultOptions, setDefaultOptions] = useState<Option[]>([]);

  useEffect(() => {
    loadOptions("").then(setDefaultOptions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOptions = async (search: string): Promise<Option[]> => {
    const response = await getAppointmentsService({
      page: 1,
      per_page: 50,
      search,
      filters: {},
      sorts: {},
    });

    const slots = (response.result ?? []) as AppointmentRawSlot[];
    return buildAppointmentOptions(slots);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Afspraak koppelen</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleStore}>
          <div className="space-y-4 py-4">
            <SelectSearchAsync
              isMulti
              isClearable
              defaultOptions={defaultOptions}
              loadOptions={loadOptions}
              rules={{
                name: "appointments",
                control,
                options: {
                  required: "Selecteer ten minste één afspraak",
                },
                errors,
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button type="submit">Koppelen</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

