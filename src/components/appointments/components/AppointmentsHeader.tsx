
import React from "react";
import { AppointmentActions } from "./AppointmentActions";
import { TeamRes } from "@/zustand/types/teamT";

interface AppointmentsHeaderProps {
  teams: TeamRes[];
}

export const AppointmentsHeader: React.FC<AppointmentsHeaderProps> = ({
  teams,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Planning</h1>
        <p className="text-muted-foreground">
          Planning & beschikbaarheid overzicht
        </p>
      </div>
      <AppointmentActions
        teams={teams}
      />
    </div>
  );
};
