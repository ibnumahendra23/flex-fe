
import React from "react";
// import { AppointmentActions } from "./AppointmentActions";
// import { TeamRes } from "@/zustand/types/teamT";
import { Button } from "@/components/ui/button";
import { PlusCircle, Settings } from "lucide-react";

interface AppointmentsHeaderProps {
  // teams: TeamRes[];
  handleOpenCreateDialog: (open: boolean) => void;
}

export const AppointmentsHeader: React.FC<AppointmentsHeaderProps> = ({
  // teams,
  handleOpenCreateDialog
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Planning</h1>
        <p className="text-muted-foreground">
          Planning & beschikbaarheid overzicht
        </p>
      </div>
        <Button
          className="bg-primary hover:bg-primary/90"
          onClick={() => handleOpenCreateDialog(true)}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Nieuwe Afspraak
        </Button>
    </div>
  );
};
