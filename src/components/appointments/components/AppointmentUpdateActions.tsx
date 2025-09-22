
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AppointmentUpdateReq } from "@/zustand/types/appointmentT";
import { UpdateAppointmentForm } from "./form/UpdateAppointmentForm";


interface AppointmentUpdateActionsProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AppointmentUpdateReq) => Promise<void>;
  isLoading?: boolean;
  isReschedule?: boolean;
}


export const AppointmentUpdateActions: React.FC<AppointmentUpdateActionsProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
  isLoading = false,
  isReschedule = false,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:w-[600px]">
        <DialogHeader>
          <DialogTitle>Afspraak Bijwerken</DialogTitle>
          <DialogDescription>
            Vul de details in om de afspraak bij te werken.
          </DialogDescription>
        </DialogHeader>
        <UpdateAppointmentForm onSubmit={onSubmit} isLoading={isLoading} isReschedule={isReschedule} />
      </DialogContent>
    </Dialog>
  );
};
