// appointmentService.ts
import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { AppointmentParams, AssignedAppointmentRes, AppointmentRes, AppointmentTaskReq, AppointmentTaskRes, UnclassifiedAppointmentRes } from "../types/appointmentT";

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

export const getAppointmentService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<AppointmentRes>> => {
    const { data } = await mainApi.get(`/appointment-team/${id}/list`, { params });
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

// Appointment Task Services
export const getAppointmentTasksService = async (appointmentId: string): Promise<ApiSuccessPaginated<AppointmentTaskRes>> => {
    const { data } = await mainApi.get(`/appointments/${appointmentId}/task`);
    if (!data.success) throw data;
    return data;
};

export const getAppointmentTaskService = async (taskId: string): Promise<ApiSuccess<AppointmentTaskRes>> => {
    const { data } = await mainApi.get(`/appointments/${taskId}/task`);
    if (!data.success) throw data;
    return data;
};

export const createAppointmentTaskService = async (task: AppointmentTaskReq): Promise<ApiSuccess<AppointmentTaskRes>> => {
    const { data } = await mainApi.post("/appointments/task", task);
    if (!data.success) throw data;
    return data;
};

export const updateAppointmentTaskService = async (taskId: string, task: AppointmentTaskReq): Promise<ApiSuccess<AppointmentTaskRes>> => {
    const { data } = await mainApi.put(`/appointments/${taskId}/task`, task);
    if (!data.success) throw data;
    return data;
};

export const deleteAppointmentTaskService = async (taskId: string[]): Promise<ApiSuccess<AppointmentTaskRes>> => {
    const { data } = await mainApi.delete(`/appointments/task`, {
        data: { ids: taskId }
    });
    if (!data.success) throw data;
    return data;
};
