import { Layout } from "@/components/layout/Layout";
import { DailyTeamAppointments } from "../DailyTeamAppointments";
import { useGetUnclassifiedAppointments, useUpdateAppointment } from "@/zustand/hooks/useAppointment";
import { useEffect, useState } from "react";
import { AppointmentParams, AssignedAppointmentRes, UnclassifiedAppointmentRes } from "@/zustand/types/appointmentT";
import { useNavigate, useParams } from "react-router-dom";
import { useGetMyTeams } from "@/zustand/hooks/useSetting";
import { TeamRes } from "@/zustand/types/teamT";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { getAssignedAppointmentsService } from "@/zustand/services/appointmentService";
import { appendIfExists } from "@/utils/dataTransform";

export default function AppointmentDetail() {
    const navigate = useNavigate();
    const { date } = useParams<{ date: string }>();

    const [unclassifiedAppointmentsParams, setUnclassifiedAppointmentsParams] = useState<AppointmentParams>({
        date: date || "",
        page: 1,
        per_page: 10,
    });

    const [teamsParams, setTeamsParams] = useState<ParamGlobal>(defaultParams);
    const [unclassifiedAppointments, setUnclassifiedAppointments] = useState<UnclassifiedAppointmentRes[]>([]);
    const [assignedAppointments, setAssignedAppointments] = useState<AssignedAppointmentRes[]>([]);
    const [teams, setTeams] = useState<TeamRes[]>([]);

    const getUnclassifiedAppointmentsZ = useGetUnclassifiedAppointments(unclassifiedAppointmentsParams);
    const getTeamsZ = useGetMyTeams(teamsParams);
    const updateAppointmentZ = useUpdateAppointment();

    const handleBackToOverview = () => {
        navigate("/appointments");
    };

    const handleAppointmentAssign = (appointmentId: string, teamId: string) => {
        const formData = new FormData();
        appendIfExists(formData, "_method", "put");
        appendIfExists(formData, "company_team_id", teamId);

        appendIfExists(formData, "address[street]", "Vermeerplantsoen");
        appendIfExists(formData, "address[postal_code]", "5151WP");
        appendIfExists(formData, "address[house_number]", "55");
        appendIfExists(formData, "address[house_number_addition]", "");
        appendIfExists(formData, "address[city]", "Heusden");
        appendIfExists(formData, "address[province]", "Noord-Brabant");

        updateAppointmentZ.mutate({ id: appointmentId, formData }, {
            onSuccess: () => {
                handleRealTimeUpdate(appointmentId, teamId);
            },
            onError: (error) => {
                console.error("Failed to assign appointment:", error);
            },
        });
    };

    const handleRealTimeUpdate = (appointmentId: string, teamId: string) => {
        const movedFromUnclassified = unclassifiedAppointments.find(a => a.id === appointmentId);
        if (movedFromUnclassified) {
            setUnclassifiedAppointments(prev => prev.filter(a => a.id !== appointmentId));

            setAssignedAppointments(prev => [
                ...prev,
                {
                    ...movedFromUnclassified,
                    team: teams.find(t => t.id === teamId) || null,
                }
            ]);
        } else {
            setAssignedAppointments(prev => {
                const target = prev.find(a => a.id === appointmentId);
                if (!target) return prev;

                const updated = {
                    ...target,
                    team: teams.find(t => t.id === teamId) || null,
                };

                return prev.map(item => item.id === appointmentId ? updated : item);
            });
        }
    }

    useEffect(() => {
        if (getUnclassifiedAppointmentsZ.isSuccess) {
            setUnclassifiedAppointments(getUnclassifiedAppointmentsZ.data.result.data);
        }
    }, [getUnclassifiedAppointmentsZ.isSuccess]);

    useEffect(() => {
        const fetchAssignedPerTeam = async () => {
            if (!teams.length || !date) return;

            const results: AssignedAppointmentRes[] = [];

            await Promise.all(
                teams.map(async (team) => {
                    const res = await getAssignedAppointmentsService({
                        date,
                        page: 1,
                        per_page: 10,
                        company_team_id: team.id,
                    });

                    if (res.success) {
                        results.push(...res.result.data);
                    }
                })
            );

            setAssignedAppointments(results);
        };

        fetchAssignedPerTeam();
    }, [teams, date]);

    useEffect(() => {
        if (getTeamsZ.isSuccess) {
            setTeams(getTeamsZ.data.result.data);
        }
    }, [getTeamsZ.isSuccess]);

    return (
        <Layout>
            <div className="px-[24px] py-6 space-y-6">
                <h1 className="text-3xl font-bold tracking-tight">Appointment Detail</h1>
                <p className="text-muted-foreground">Details of the selected appointment will be displayed here.</p>
                <div className="space-y-6">
                    <DailyTeamAppointments
                        date={date || ""}
                        unclassifiedAppointments={unclassifiedAppointments}
                        assignedAppointments={assignedAppointments}
                        teams={teams}
                        onBackToOverview={handleBackToOverview}
                        onAppointmentAssign={handleAppointmentAssign}
                    />
                </div>
            </div>
        </Layout>
    );
}