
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
  appointmentId?: string;
  isLoading?: boolean;
}


export const AppointmentUpdateActions: React.FC<AppointmentUpdateActionsProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
  appointmentId,
  isLoading = false,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:w-[600px]">
        <DialogHeader>
          <DialogTitle>Nieuwe Afspraak Inplannen</DialogTitle>
          <DialogDescription>
            Vul het formulier in om een nieuwe afspraak in te plannen.
          </DialogDescription>
        </DialogHeader>
        <UpdateAppointmentForm onSubmit={onSubmit} isLoading={isLoading}
          appointmentId={appointmentId} />
      </DialogContent>
    </Dialog>
  );
};
