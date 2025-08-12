import { Layout } from "@/components/layout/Layout";
import { DailyTeamAppointments } from "../DailyTeamAppointments";
import {
    useGetUnclassifiedAppointments,
    useUpdateAppointment,
} from "@/zustand/hooks/useAppointment";
import { useEffect, useMemo, useState } from "react";
import {
    AppointmentParams,
    AssignedAppointmentRes,
    UnclassifiedAppointmentRes,
} from "@/zustand/types/appointmentT";
import { useNavigate, useParams } from "react-router-dom";
import { useGetMyTeams } from "@/zustand/hooks/useSetting";
import { TeamRes } from "@/zustand/types/teamT";
import { ApiSuccessPaginated, defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { getAssignedAppointmentsService } from "@/zustand/services/appointmentService";
import { appendIfExists } from "@/utils/dataTransform";
import { useQueryClient } from "@tanstack/react-query";

export default function AppointmentDetail() {
    const navigate = useNavigate();
    const { date } = useParams<{ date: string }>();
    const queryClient = useQueryClient();

    // ====== PARAMS ======
    const [unclassifiedAppointmentsParams, setUnclassifiedAppointmentsParams] =
        useState<AppointmentParams>({
            date: date || "",
            page: 1,
            per_page: 10,
        });

    const [teamsParams] = useState<ParamGlobal>(defaultParams);

    // ====== SERVER STATE VIA RQ ======
    const getUnclassifiedAppointmentsZ = useGetUnclassifiedAppointments(
        unclassifiedAppointmentsParams
    );
    const getTeamsZ = useGetMyTeams(teamsParams);
    const updateAppointmentZ = useUpdateAppointment();

    // Source of truth dari React Query (bisa kosong)
    const unclassifiedData: UnclassifiedAppointmentRes[] =
        getUnclassifiedAppointmentsZ.data?.result?.data ?? [];

    // ====== UI SHADOW STATE (untuk DnD dll) ======
    const [uiUnclassified, setUiUnclassified] = useState<
        UnclassifiedAppointmentRes[]
    >([]);
    const [assignedAppointments, setAssignedAppointments] = useState<
        AssignedAppointmentRes[]
    >([]);
    const [teams, setTeams] = useState<TeamRes[]>([]);

    // key halaman supaya sinkronisasi UI deterministic saat pindah page/param
    const pageKey = useMemo(
        () =>
            `${unclassifiedAppointmentsParams.date}|${unclassifiedAppointmentsParams.page}|${unclassifiedAppointmentsParams.per_page}`,
        [
            unclassifiedAppointmentsParams.date,
            unclassifiedAppointmentsParams.page,
            unclassifiedAppointmentsParams.per_page,
        ]
    );

    // ====== NAV ======
    const handleBackToOverview = () => {
        navigate("/appointments");
    };

    // ====== ASSIGN (mutasi) ======
    const handleAppointmentAssign = (appointmentId: string, teamId: string) => {
        const formData = new FormData();
        appendIfExists(formData, "_method", "put");
        appendIfExists(formData, "company_team_id", teamId);

        updateAppointmentZ.mutate(
            { id: appointmentId, formData },
            {
                onSuccess: () => {
                    // a) Update UI shadow: keluarkan dari unclassified, masukkan ke assigned
                    const moved =
                        uiUnclassified.find((a) => a.id === appointmentId) ||
                        unclassifiedData.find((a) => a.id === appointmentId) ||
                        null;

                    setUiUnclassified((prev) =>
                        prev.filter((a) => a.id !== appointmentId)
                    );

                    if (moved) {
                        setAssignedAppointments((prev) => [
                            ...prev,
                            {
                                ...moved,
                                team: teams.find((t) => t.id === teamId) || null,
                            },
                        ]);
                    } else {
                        // jika tidak ketemu di UI shadow, minimal update tim di assigned jika ada
                        setAssignedAppointments((prev) =>
                            prev.map((a) =>
                                a.id === appointmentId
                                    ? { ...a, team: teams.find((t) => t.id === teamId) || null }
                                    : a
                            )
                        );
                    }

                    // b) Update cache React Query supaya konsisten saat re-render
                    //    Pastikan queryKey sama persis dengan di useGetUnclassifiedAppointments
                    queryClient.setQueryData(
                        ["unclassifiedAppointments", unclassifiedAppointmentsParams],
                        (old: ApiSuccessPaginated<UnclassifiedAppointmentRes> | undefined) => {
                            if (!old?.result?.data) return old;
                            return {
                                ...old,
                                result: {
                                    ...old.result,
                                    data: old.result.data.filter(
                                        (a: UnclassifiedAppointmentRes) => a.id !== appointmentId
                                    ),
                                },
                            };
                        }
                    );
                },
                onError: (error) => {
                    console.error("Failed to assign appointment:", error);
                    // TODO: tampilkan toast kalau ada sistem notifikasi
                },
            }
        );
    };

    // ====== UNASSIGN (mutasi) ======
    const handleAppointmentUnassign = (appointmentId: string) => {
        // cari appointment dari assigned
        const moved = assignedAppointments.find(a => a.id === appointmentId);
        if (!moved) return;

        // 1) UI
        setAssignedAppointments(prev => prev.filter(a => a.id !== appointmentId));
        setUiUnclassified(prev => [{ ...moved, team: null }, ...prev]);

        // 2) Cache RQ (kembalikan ke unclassified list halaman aktif)
        queryClient.setQueryData(
            ["unclassifiedAppointments", unclassifiedAppointmentsParams],
            (old: ApiSuccessPaginated<UnclassifiedAppointmentRes> | undefined) => {
                if (!old?.result) return old;
                const data = old.result.data ?? [];
                // hindari duplikat
                if (data.some(d => d.id === appointmentId)) return old;
                return {
                    ...old,
                    result: {
                        ...old.result,
                        data: [{ ...(moved), team: null }, ...data],
                    },
                };
            }
        );
    };

    // ====== SINKRONISASI UI SHADOW DARI RQ ======
    // Selalu set, termasuk saat kosong. pageKey memastikan reset saat pindah halaman.
    // dataUpdatedAt memastikan efek terpanggil saat data fresh masuk.
    useEffect(() => {
        if (getUnclassifiedAppointmentsZ.isSuccess) {
            setUiUnclassified(unclassifiedData);
        }
        if (getUnclassifiedAppointmentsZ.isError) {
            setUiUnclassified([]); // opsional: kosongkan saat error
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        pageKey,
        getUnclassifiedAppointmentsZ.isSuccess,
        getUnclassifiedAppointmentsZ.isError,
        getUnclassifiedAppointmentsZ.dataUpdatedAt,
    ]);

    // ====== TEAMS (server -> local) ======
    useEffect(() => {
        if (getTeamsZ.isSuccess) {
            setTeams(getTeamsZ.data.result.data);
        }
    }, [getTeamsZ.isSuccess, getTeamsZ.data]);

    // ====== ASSIGNED PER TEAM (fetch paralel) ======
    useEffect(() => {
        let cancelled = false;

        const fetchAssignedPerTeam = async () => {
            if (!teams.length || !date) return;

            const results: AssignedAppointmentRes[] = [];
            const settled = await Promise.allSettled(
                teams.map(team =>
                    getAssignedAppointmentsService({ date, page: 1, per_page: 10, company_team_id: team.id })
                )
            );

            for (const s of settled) {
                if (s.status === "fulfilled" && s.value?.success) {
                    results.push(...s.value.result.data);
                }
            }

            if (!cancelled) setAssignedAppointments(results);
        };

        fetchAssignedPerTeam();
        return () => { cancelled = true; };
    }, [teams, date]);

    // ====== DnD handler (contoh, kalau komponenmu expose onDragEnd) ======
    const handleDragEndUnclassified = (
        sourceIndex: number,
        destIndex: number
    ) => {
        if (destIndex == null || destIndex === sourceIndex) return;
        setUiUnclassified((prev) => {
            const next = [...prev];
            const [moved] = next.splice(sourceIndex, 1);
            next.splice(destIndex, 0, moved);
            return next;
        });
    };

    return (
        <Layout>
            <div className="px-[24px] py-6 space-y-6">
                <h1 className="text-3xl font-bold tracking-tight">Appointment Detail</h1>
                <p className="text-muted-foreground">
                    Details of the selected appointment will be displayed here.
                </p>

                <div className="space-y-6">
                    <DailyTeamAppointments
                        date={date || ""}
                        unclassifiedAppointments={uiUnclassified}
                        assignedAppointments={assignedAppointments}
                        teams={teams}
                        onBackToOverview={handleBackToOverview}
                        onAppointmentAssign={handleAppointmentAssign}
                        onUnclassifiedDragEnd={handleDragEndUnclassified}
                        onAppointmentUnassign={handleAppointmentUnassign}

                    />
                </div>
            </div>
        </Layout>
    );
}