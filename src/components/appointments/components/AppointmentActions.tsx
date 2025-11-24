
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { NewAppointmentForm } from "./form/NewAppointmentForm";
import { AppointmentReq, AppointmentUpdateReq } from "@/zustand/types/appointmentT";


interface AppointmentActionsProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AppointmentReq) => Promise<void>;
  isLoading?: boolean;
}


export const AppointmentActions: React.FC<AppointmentActionsProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
  isLoading = false,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:w-[620px] md:w-[700px] lg:w-[1200px]  w-full">
        <DialogHeader>
          <DialogTitle>Nieuwe Afspraak Inplannen</DialogTitle>
          <DialogDescription>
            Vul het formulier in om een nieuwe afspraak in te plannen.
          </DialogDescription>
        </DialogHeader>
        <NewAppointmentForm onSubmit={onSubmit} isLoading={isLoading} />
      </DialogContent>
    </Dialog>
  );
};
