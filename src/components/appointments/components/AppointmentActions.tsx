
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { NewAppointmentForm } from "./form/NewAppointmentForm";
import { FormProvider, useForm } from "react-hook-form";
import { AppointmentReq, appointmentStatusMap } from "@/zustand/types/appointmentT";
import { TeamRes } from "@/zustand/types/teamT";
import { useCreateAppointment } from "@/zustand/hooks/useAppointment";
import { appendAddress, appendIfExists, appendLeads } from "@/utils/dataTransform";
import { formatDateToPayload } from "@/utils/format";


interface AppointmentActionsProps {
  teams: TeamRes[];
}

const defaultAppointmentData: AppointmentReq = {
  leads: "",
  dates: [
    {
      date: "",
      // time: "",
      company_agenda_id: null,
      company_team_id: null,
    }
  ],
  title: "",
  description: "",
  status: Object.keys(appointmentStatusMap)[0] as keyof typeof appointmentStatusMap,
  appointment_type: "quotation",
  address: {
    street: "",
    postal_code: "",
    house_number: "",
    house_number_addition: undefined,
    city: "",
    province: ""
  }
}


export const AppointmentActions: React.FC<AppointmentActionsProps> = ({
  teams,
}) => {
  const navigate = useNavigate();
  const createAppointmentZ = useCreateAppointment();

  const methods = useForm<AppointmentReq>({
    defaultValues: defaultAppointmentData,
  });


  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const onSubmit = async (data: AppointmentReq) => {
    const formData = new FormData();

    appendIfExists(formData, "title", data.title);
    appendIfExists(formData, "description", data.description);
    appendIfExists(formData, "status", data.status);
    appendIfExists(formData, "appointment_type", data.appointment_type);
    appendIfExists(formData, "leads[]", typeof data.leads === "string" ? data.leads : data.leads.value);
    // appendLeads(formData, data.leads);

    appendAddress(formData, data.address);

    data.dates.forEach((date, index) => {
      appendIfExists(formData, `dates[${index}][date]`, formatDateToPayload(date.date));
      appendIfExists(formData, `dates[${index}][company_agenda_id]`, date.company_agenda_id || "");
    });

    try {
      await createAppointmentZ.mutateAsync(formData);
      setIsDialogOpen(false);
      methods.reset(defaultAppointmentData);
    } catch (error) {
      console.error("Failed to create appointment:", error);
    }
  };

  const handleSettingsClick = () => {
    navigate("/settings#appointments");
  };

  return (
    <>
      <div className="flex gap-2">
        <Button
          className="bg-primary hover:bg-primary/90"
          onClick={() => setIsDialogOpen(true)}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Nieuwe Afspraak
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={handleSettingsClick}
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nieuwe Afspraak Inplannen</DialogTitle>
            <DialogDescription>
              Vul het formulier in om een nieuwe afspraak in te plannen.
            </DialogDescription>
          </DialogHeader>
          <FormProvider {...methods}>
            <NewAppointmentForm onSubmit={onSubmit} />
          </FormProvider>
        </DialogContent>
      </Dialog>
    </>
  );
};
