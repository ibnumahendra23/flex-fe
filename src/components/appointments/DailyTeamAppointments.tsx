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
  onUnclassifiedDragEnd?: (sourceIndex: number, destIndex: number) => void;
  onAppointmentUnassign?: (appointmentId: string) => void;
}

export const DailyTeamAppointments: React.FC<DailyTeamAppointmentsProps> = ({
  date,
  unclassifiedAppointments,
  assignedAppointments,
  teams,
  onBackToOverview,
  onAppointmentAssign,
  onUnclassifiedDragEnd,
  onAppointmentUnassign
}) => {
  const [optimizingRoute, setOptimizingRoute] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, appointment: UnclassifiedAppointmentRes) => {
    e.dataTransfer.setData("appointmentId", appointment.id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragStartUnclassified = (
    e: React.DragEvent,
    appointment: UnclassifiedAppointmentRes
  ) => {
    const payload = { id: appointment.id, source: "unclassified" as const };
    e.dataTransfer.setData("text/plain", JSON.stringify(payload));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragStartAssigned = (
    e: React.DragEvent,
    appointment: AssignedAppointmentRes
  ) => {
    const payload = {
      id: appointment.id,
      source: "assigned" as const,
      fromTeamId: appointment.team?.id,
    };
    e.dataTransfer.setData("text/plain", JSON.stringify(payload));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (e: React.DragEvent, teamId: string | null = null) => {
    e.preventDefault();
    const payload = e.dataTransfer.getData("text/plain");
    if (!payload) return;

    const data = JSON.parse(payload) as {
      id: string; source: "unclassified" | "assigned"; fromTeamId?: string;
    };
    if (!data.id) return;

    if (teamId) {
      onAppointmentAssign(data.id, teamId);     // assign / reassign
    } else {
      onAppointmentUnassign?.(data.id);         // unassign ke kolom Unassigned
    }
  };

  // const handleDrop = (e: React.DragEvent, teamId: string | null = null) => {
  //   e.preventDefault();
  //   const appointmentId = e.dataTransfer.getData("appointmentId");
  //   if (appointmentId && teamId) {
  //     onAppointmentAssign(appointmentId, teamId);
  //   }
  // };

  // const handleDrop = (e: React.DragEvent, teamId: string | null = null) => {
  //   e.preventDefault();
  //   const payload = e.dataTransfer.getData("text/plain"); // lihat #3
  //   if (!payload) return;

  //   const data = JSON.parse(payload) as { id: string; source: "unclassified" | "assigned"; fromTeamId?: string };

  //   if (!data.id) return;

  //   if (teamId) {
  //     // assign / reassign
  //     onAppointmentAssign(data.id, teamId);
  //   } else {
  //     // unassign (drag dari team ke Unassigned)
  //     onAppointmentUnassign?.(data.id);
  //   }
  // };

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
    alert("autoAssignAppointments");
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
        onDragStart={handleDragStartUnclassified}   // ⬅️ pakai yang unclassified
        onDrop={(e) => handleDrop(e)}
      />


      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teams.map(team => (
          <TeamAppointmentCard
            key={team.id}
            team={team}
            assignedAppointments={teamAppointments[team.id] || []}
            onDragStartAssigned={handleDragStartAssigned}   // ⬅️ prop baru
            onGeneratePdf={generateWorklistPdf}
            isGeneratingPdf={generatingPdf === team.id}
            onDrop={e => handleDrop(e, team.id)}
          />
        ))}
      </div>
    </div>
  );
};
