import React, { useMemo, useState } from "react";
import { AppointmentHeader } from "./components/AppointmentHeader";
import { TeamAppointmentCard } from "./components/TeamAppointmentCard";
import { UnassignedAppointments } from "./UnassignedAppointments";
import { optimizeRoutes as optimizeRoutesUtil } from "./utils/route-optimization";
import { AppointmentRes, AssignedAppointmentRes, UnclassifiedAppointmentRes } from "@/zustand/types/appointmentT";
import { TeamRes } from "@/zustand/types/teamT";
import { useUpdateAppointment } from "@/zustand/hooks/useAppointment";

interface DailyTeamAppointmentsProps {
  date: string;
  unclassifiedAppointments: UnclassifiedAppointmentRes[];
  assignedAppointments: AssignedAppointmentRes[];
  teams: TeamRes[];
  onBackToOverview: () => void;
  onAppointmentAssign: (appointmentId: string, teamId: string) => void;
}

export const DailyTeamAppointments: React.FC<DailyTeamAppointmentsProps> = ({
  date,
  unclassifiedAppointments,
  assignedAppointments,
  teams,
  onBackToOverview,
  onAppointmentAssign
}) => {
  const [optimizingRoute, setOptimizingRoute] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, appointment: UnclassifiedAppointmentRes) => {
    e.dataTransfer.setData("appointmentId", appointment.id);
    e.dataTransfer.effectAllowed = "move";

  };

  const handleDrop = (e: React.DragEvent, teamId: string | null = null) => {
    e.preventDefault();
    const appointmentId = e.dataTransfer.getData("appointmentId");
    if (appointmentId && teamId) {
      onAppointmentAssign(appointmentId, teamId);
    }
  };

  const handleOptimizeRoutes = (type: "all" | "assigned" | "unassigned") => {
    // setOptimizingRoute(true);

    // // Simulate processing time
    // setTimeout(() => {
    //   // Apply optimization logic
    //   const optimizedAppointments = optimizeRoutesUtil(localAppointments, teams, type);

    //   // Update local state
    //   setLocalAppointments(optimizedAppointments);

    //   // Update parent state by calling onAppointmentAssign for each changed assignment
    //   optimizedAppointments.forEach(app => {
    //     const original = appointments.find(a => a.id === app.id);
    //     if (original && original.teamId !== app.teamId) {
    //       onAppointmentAssign(app.id, app.teamId || "");
    //     }
    //   });

    //   setOptimizingRoute(false);


    // }, 2000);
  };

  const generateWorklistPdf = (teamId: string, teamName: string) => {
    setGeneratingPdf(teamId);
    setTimeout(() => {
      setGeneratingPdf(null);

    }, 1500);
  };

  const autoAssignAppointments = () => {
    // setTimeout(() => {
    //   // Use the optimizeUnassigned function to auto-assign
    //   const optimizedAppointments = optimizeRoutesUtil(localAppointments, teams, "unassigned");

    //   // Update local state
    //   setLocalAppointments(optimizedAppointments);

    //   // Update parent state by calling onAppointmentAssign for each changed assignment
    //   optimizedAppointments.forEach(app => {
    //     const original = appointments.find(a => a.id === app.id);
    //     if (original && original.teamId !== app.teamId) {
    //       onAppointmentAssign(app.id, app.teamId || "");
    //     }
    //   });
    // }, 2000);
  };

  const teamAppointments = useMemo(() => {
    return teams.reduce((acc, team) => {
      acc[team.id] = assignedAppointments.filter(app => app.team?.id === team.id);
      return acc;
    }, {} as Record<string, AssignedAppointmentRes[]>);
  }, [assignedAppointments, teams]);

  return (
    <div className="space-y-6">
      <AppointmentHeader
        date={date}
        onBackToOverview={onBackToOverview}
        onOptimizeRoutes={handleOptimizeRoutes}
        onAutoAssign={autoAssignAppointments}
        isOptimizingRoute={optimizingRoute}
      />

      <UnassignedAppointments
        date={date}
        appointments={unclassifiedAppointments}
        onDragStart={handleDragStart}
        onDrop={(e) => handleDrop(e)}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teams.map(team => {
          return (
            <TeamAppointmentCard
              key={team.id}
              team={team}
              assignedAppointments={teamAppointments[team.id] || []}
              onDragStart={handleDragStart}
              onGeneratePdf={generateWorklistPdf}
              isGeneratingPdf={generatingPdf === team.id}
              onDrop={e => handleDrop(e, team.id)}
            />
          );
        })}
      </div>
    </div>
  );
};
