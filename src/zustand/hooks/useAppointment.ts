// useAppointment.ts
import { QueryKey, useMutation, useQuery, useQueryClient, UseQueryOptions } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    AppointmentParams,
    AppointmentRes,
    AppointmentTaskReq,
    AppointmentTaskRes,
    AppointmentTeamRes,
    AssignedAppointmentRes,
    UnclassifiedAppointmentRes,
    AppointmentNoteRes,
    AppointmentRawSlot
} from "../types/appointmentT";
import {
    createAppointmentService,
    deleteAppointmentService,
    getAssignedAppointmentsService,
    updateAppointmentService,
    getAppointmentTaskService,
    getAppointmentTasksService,
    createAppointmentTaskService,
    updateAppointmentTaskService,
    deleteAppointmentTaskService,
    getUnclassifiedAppointmentsService,
    getAppointmentsTeamService,
    generatePdfAppointmentTeamService,
    getAppointmentService,
    getAppointmentNotesService,
    createAppointmentNoteService,
    getAppointmentsService,
    updateAppointmentNoteService,
    deleteAppointmentNoteService,
    updateAutoAssignAppointmentService,
} from "../services/appointmentService";
import { useNavigate } from "react-router-dom";

type QueryOpts<TData> = Omit<
    UseQueryOptions<TData, ApiError, TData, QueryKey>,
    "queryKey" | "queryFn"
>;

export const useUpdateAppointmentAutoAssign = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    return useMutation<ApiSuccess<[]>, ApiError, { date: string, formData: FormData }>({
        mutationFn: ({ formData }) => updateAutoAssignAppointmentService(formData),
        onSuccess: (res, { date }) => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            navigate('/appointments/' + date);
        },
    });
};

export const useGetAssignedAppointments = (params: AppointmentParams) => {
    return useQuery<ApiSuccessPaginated<AssignedAppointmentRes>, ApiError>({
        queryKey: ['appointments', params],
        queryFn: () => getAssignedAppointmentsService(params),
    });
};

export const useGetUnclassifiedAppointments = (params: AppointmentParams) => {
    return useQuery<ApiSuccessPaginated<UnclassifiedAppointmentRes>, ApiError>({
        queryKey: ['unclassifiedAppointments', params],
        queryFn: () => getUnclassifiedAppointmentsService(params),
    });
};

export const useGetAppointmentsTeam = (
    teamId: string,
    params: ParamGlobal,
    options?: QueryOpts<ApiSuccessPaginated<AppointmentTeamRes>>
) => {
    const { enabled: optEnabled, ...rest } = options ?? {};
    const enabled = (optEnabled ?? true) && Boolean(teamId);

    return useQuery<ApiSuccessPaginated<AppointmentTeamRes>, ApiError>({
        queryKey: ["appointmentTeam", teamId, { ...params }],
        queryFn: () => getAppointmentsTeamService(teamId, params),
        enabled,
        ...rest,
    });
};

export const useGetAppointmentsSales = (params: ParamGlobal) => {
    return useQuery<ApiSuccess<AppointmentRawSlot[]>, ApiError>({
        queryKey: ['appointment', params],
        queryFn: () => getAppointmentsService(params),
    });
};

export const useGetAppointmentsExecutive = (params: ParamGlobal) => {
    return useQuery<ApiSuccess<AppointmentRawSlot[]>, ApiError>({
        queryKey: ['appointment', params],
        queryFn: () => getAppointmentsService(params),
    });
};

export const useGetAppointment = (
    id: string,
    options?: QueryOpts<ApiSuccess<AppointmentTeamRes>>
) => {
    const { enabled: optEnabled, ...rest } = options ?? {};
    const enabled = (optEnabled ?? true) && Boolean(id);

    return useQuery<ApiSuccess<AppointmentTeamRes>, ApiError>({
        queryKey: ["appointment", id],
        queryFn: () => getAppointmentService(id),
        enabled,
        ...rest,
    });
};

export const useCreateAppointment = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    return useMutation<ApiSuccess<AppointmentRes>, ApiError, FormData>({
        mutationFn: createAppointmentService,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            navigate('/appointments');
        },
    });
};

export const useCreateAppointmentTeam = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentRes>, ApiError, FormData>({
        mutationFn: createAppointmentService,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentTeam', res.result.team.id] });
        },
    });
};

export const useUpdateAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentRes>, ApiError, { id: string; formData: Partial<FormData>, teamId: string }>({
        mutationFn: updateAppointmentService,
        onSuccess: (res, { id, teamId }) => {
            queryClient.invalidateQueries({ queryKey: ['appointment', id] });
            queryClient.invalidateQueries({ queryKey: ['appointmentTeam', teamId] });
            // queryClient.invalidateQueries({ queryKey: ['appointments'] });
        },
    });
};

export const useDeleteAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentRes[]>, ApiError, { ids: string[]; force: boolean }>({
        mutationFn: ({ ids, force }) => deleteAppointmentService(ids, force),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            queryClient.invalidateQueries({ queryKey: ['appointmentTeam', res.result[0].company_team_id] });
        },
    });
};

// Appointment Task Hooks
export const useGetAppointmentTasks = (
    id: string,
    params: ParamGlobal,
    options?: QueryOpts<ApiSuccessPaginated<AppointmentTaskRes>>
) => {
    const { enabled: optEnabled, ...rest } = options ?? {};
    const enabled = (optEnabled ?? true) && Boolean(id);

    return useQuery<ApiSuccessPaginated<AppointmentTaskRes>, ApiError>({
        queryKey: ["appointmentTasks", id, { ...params }],
        queryFn: () => getAppointmentTasksService(id, params),
        enabled,
        ...rest,
    });
};

export const useGetAppointmentTask = (id: string) => {
    return useQuery<ApiSuccess<AppointmentTaskRes>, ApiError>({
        queryKey: ['appointmentTask', id],
        queryFn: () => getAppointmentTaskService(id),
        enabled: !!id,
    });
};

export const useCreateAppointmentTask = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentTaskRes>, ApiError, { teamId: string; task: FormData }>({
        mutationFn: ({ teamId, task }) => createAppointmentTaskService(teamId, task),
        onSuccess: (res, { teamId }) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentTasks', teamId] });
        },
    });
};

export const useUpdateAppointmentTask = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentTaskRes>, ApiError, { teamId: string; task: FormData; }>({
        mutationFn: ({ teamId, task }) => updateAppointmentTaskService(teamId, task),
        onSuccess: (res, { teamId }) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentTasks', teamId] });
        },
    });
};

export const useDeleteAppointmentTask = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentTaskRes[]>, ApiError, { ids: string[]; force: boolean, teamId: string }>({
        mutationFn: ({ ids, force, teamId }) => deleteAppointmentTaskService(ids, force, teamId),
        onSuccess: (res, { teamId }) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentTasks', teamId] });
            queryClient.invalidateQueries({ queryKey: ['appointmentTeam', teamId] });
        },
    });
};

// Appointment Notes Hooks
export const useGetAppointmentNotes = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<AppointmentNoteRes>, ApiError>({
        queryKey: ['appointmentNotes', id, params],
        queryFn: () => getAppointmentNotesService(id, params),
        enabled: !!id,
    });
}

export const useCreateAppointmentNote = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentNoteRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: ({ id, formData }) => createAppointmentNoteService(id, formData),
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentNotes', id] });
        },
    });
};

export const useUpdateAppointmentNote = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentNoteRes>, ApiError, { id: string; noteId: string; formData: FormData }>({
        mutationFn: ({ id, noteId, formData }) => updateAppointmentNoteService(id, noteId, formData),
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentNotes', id] });
        },
    });
};

export const useDeleteAppointmentNote = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentNoteRes[]>, ApiError, { id: string; noteIds: string[] }>({
        mutationFn: ({ id, noteIds }) => deleteAppointmentNoteService(id, noteIds),
        onSuccess: (res, { id, noteIds }) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentNotes', id] });
        },
    });
};
