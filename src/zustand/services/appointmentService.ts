// appointmentService.ts
import { mainApi } from "@/utils/axios";
import {
    ApiSuccess,
    ApiSuccessPaginated,
    ParamGlobal
} from "../types/apiT";
import {
    AppointmentParams,
    AssignedAppointmentRes,
    AppointmentRes,
    AppointmentTaskReq,
    AppointmentTaskRes,
    UnclassifiedAppointmentRes,
    AppointmentTeamRes,
    AppointmentNoteReq,
    AppointmentNoteRes,
    AppointmentRawSlot
} from "../types/appointmentT";

export const getAssignedAppointmentsService = async (params: AppointmentParams): Promise<ApiSuccessPaginated<AssignedAppointmentRes>> => {
    const { data } = await mainApi.get("/appointments/list-day", { params });
    if (!data.success) throw data;
    return data;
};

export const getUnclassifiedAppointmentsService = async (params: AppointmentParams): Promise<ApiSuccessPaginated<UnclassifiedAppointmentRes>> => {
    const { data } = await mainApi.get("/appointments/list-day", { params });
    if (!data.success) throw data;
    return data;
};

export const getAppointmentsTeamService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<AppointmentTeamRes>> => {
    const { data } = await mainApi.get(`/appointment-team/${id}/list`, { params });
    if (!data.success) throw data;
    return data;
};

export const generatePdfAppointmentTeamService = async (id: string): Promise<Blob> => {
    const response = await mainApi.get(`/appointments/${id}/download-pdf`, {
        responseType: 'blob',
    });
    return response.data;
}

export const getAppointmentsService = async (params: ParamGlobal): Promise<ApiSuccess<AppointmentRawSlot[]>> => {
    const { data } = await mainApi.get(`/appointments`, { params });
    if (!data.success) throw data;
    return data;
}

export const getAppointmentService = async (id: string): Promise<ApiSuccess<AppointmentTeamRes>> => {
    const { data } = await mainApi.get(`/appointments/${id}`);
    if (!data.success) throw data;
    return data;
};

export const createAppointmentService = async (formData: FormData): Promise<ApiSuccess<AppointmentRes>> => {
    const { data } = await mainApi.post("/appointments", formData);
    if (!data.success) throw data;
    return data;
};

export const updateAppointmentService = async ({ id, formData }: { id: string, formData: Partial<FormData> }): Promise<ApiSuccess<AppointmentRes>> => {
    const { data } = await mainApi.post(`/appointments/${id}`, formData);
    if (!data.success) throw data;
    return data;
};

export const deleteAppointmentService = async (ids: string[], force: boolean): Promise<ApiSuccess<AppointmentRes[]>> => {
    const { data } = await mainApi.delete(`/appointments`, {
        params: { force },
        data: { ids }
    });
    if (!data.success) throw data;
    return data;
};

export const updateAutoAssignAppointmentService = async (formData: FormData): Promise<ApiSuccess<[]>> => {
    const { data } = await mainApi.post(`/appointments/auto-assign`, formData);
    if (!data.success) throw data;
    return data;
};

// Appointment Task Services
export const getAppointmentTasksService = async (taskId: string, params: ParamGlobal): Promise<ApiSuccessPaginated<AppointmentTaskRes>> => {
    const { data } = await mainApi.get(`/appointments/${taskId}/task`, { params });
    if (!data.success) throw data;
    return data;
};

export const getAppointmentTaskService = async (taskId: string): Promise<ApiSuccess<AppointmentTaskRes>> => {
    const { data } = await mainApi.get(`/appointments/${taskId}/task`);
    if (!data.success) throw data;
    return data;
};

export const createAppointmentTaskService = async (teamId: string, task: FormData): Promise<ApiSuccess<AppointmentTaskRes>> => {
    const { data } = await mainApi.post(`/appointments/${teamId}/task`, task);
    if (!data.success) throw data;
    return data;
};

export const updateAppointmentTaskService = async (teamId: string, task: FormData): Promise<ApiSuccess<AppointmentTaskRes>> => {
    const { data } = await mainApi.post(`/appointments/${teamId}/task`, task);
    if (!data.success) throw data;
    return data;
};

export const deleteAppointmentTaskService = async (taskId: string[], force: boolean, teamId: string): Promise<ApiSuccess<AppointmentTaskRes[]>> => {
    if (!taskId || taskId.length === 0) {
        throw new Error("No task IDs provided for deletion");
    }
    const { data } = await mainApi.delete(`/appointments/${teamId}/task`, {
        params: { force },
        data: { ids: taskId }
    });
    if (!data.success) throw data;
    return data;
};

// Appointment Note Services
export const getAppointmentNotesService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<AppointmentNoteRes>> => {
    const { data } = await mainApi.get(`/appointments/${id}/notes`, { params });
    if (!data.success) throw data;
    return data;
};

export const createAppointmentNoteService = async (id: string, formData: FormData): Promise<ApiSuccess<AppointmentNoteRes>> => {
    const { data } = await mainApi.post(`/appointments/${id}/notes`, formData);
    if (!data.success) throw data;
    return data;
};

export const updateAppointmentNoteService = async (id: string, noteId: string, formData: FormData): Promise<ApiSuccess<AppointmentNoteRes>> => {
    const { data } = await mainApi.put(`/appointments/${id}/notes/${noteId}`, formData);
    if (!data.success) throw data;
    return data;
};

export const deleteAppointmentNoteService = async (id: string, noteIds: string[]): Promise<ApiSuccess<AppointmentNoteRes[]>> => {
    const { data } = await mainApi.delete(`/appointments/${id}/notes`, {
        data: { ids: noteIds }
    });

    if (!data.success) throw data;
    return data;
};
