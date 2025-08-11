// useAppointment.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
    getAppointmentService,
    getAppointmentNotesService,
    createAppointmentNoteService,
    getAppointmentsService,
} from "../services/appointmentService";
import { useNavigate } from "react-router-dom";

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

export const useGetAppointmentsTeam = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<AppointmentTeamRes>, ApiError>({
        queryKey: ['appointmentTeam', id, params],
        queryFn: () => getAppointmentsTeamService(id, params),
        enabled: !!id,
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

export const useGetAppointment = (id: string) => {
    return useQuery<ApiSuccess<AppointmentRes>, ApiError>({
        queryKey: ['appointment', id],
        queryFn: () => getAppointmentService(id),
        enabled: !!id,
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

export const useUpdateAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentRes>, ApiError, { id: string; formData: Partial<FormData> }>({
        mutationFn: updateAppointmentService,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
        },
    });
};

export const useDeleteAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentRes[]>, ApiError, { ids: string[]; force: boolean }>({
        mutationFn: ({ ids, force }) => deleteAppointmentService(ids, force),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
        },
    });
};

// Appointment Task Hooks
export const useGetAppointmentTasks = (appointmentId: string) => {
    return useQuery<ApiSuccessPaginated<AppointmentTaskRes>, ApiError>({
        queryKey: ['appointmentTasks', appointmentId],
        queryFn: () => getAppointmentTasksService(appointmentId),
        enabled: !!appointmentId,
    });
}

export const useGetAppointmentTask = (taskId: string) => {
    return useQuery<ApiSuccess<AppointmentTaskRes>, ApiError>({
        queryKey: ['appointmentTask', taskId],
        queryFn: () => getAppointmentTaskService(taskId),
        enabled: !!taskId,
    });
};

export const useCreateAppointmentTask = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentTaskRes>, ApiError, AppointmentTaskReq>({
        mutationFn: createAppointmentTaskService,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentTasks', res.result.appointment_id] });
        },
    });
};

export const useUpdateAppointmentTask = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentTaskRes>, ApiError, { taskId: string; task: AppointmentTaskReq }>({
        mutationFn: ({ taskId, task }) => updateAppointmentTaskService(taskId, task),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentTasks', res.result.appointment_id] });
        },
    });
};

export const useDeleteAppointmentTask = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentTaskRes>, ApiError, string[]>({
        mutationFn: deleteAppointmentTaskService,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentTasks', res.result.appointment_id] });
        },
    });
};


// Appointment Notes Hooks
export const useGetAppointmentNotes = (appointmentId: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<AppointmentNoteRes>, ApiError>({
        queryKey: ['appointmentNotes', appointmentId],
        queryFn: () => getAppointmentNotesService(appointmentId, params),
        enabled: !!appointmentId,
    });
}

export const useCreateAppointmentNote = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AppointmentNoteRes>, ApiError, { appointmentId: string; formData: FormData }>({
        mutationFn: ({ appointmentId, formData }) => createAppointmentNoteService(appointmentId, formData),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['appointmentNotes', res.result.appointment_id] });
        },
    });
};
