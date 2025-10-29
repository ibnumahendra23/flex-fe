import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import {
    AdminSupportMessageReq,
    AdminSupportMessageRes,
    AdminSupportTicketReq,
    AdminSupportTicketRes,
    AdminSupportTicketUpdateReq,
} from "../types/adminSupportT";

export const getAdminSupportsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<AdminSupportTicketRes>> => {
    const { data } = await mainApi.get("/admin/supports", { params });
    if (!data.success) throw data;
    return data;
};

export const getAdminSupportService = async (id: string): Promise<ApiSuccess<AdminSupportTicketRes>> => {
    const { data } = await mainApi.get(`/admin/supports/${id}`);
    if (!data.success) throw data;
    return data;
}

export const createAdminSupportService = async (payload: FormData | AdminSupportTicketReq): Promise<ApiSuccess<AdminSupportTicketRes>> => {
    const { data } = await mainApi.post("/admin/supports", payload);
    if (!data.success) throw data;
    return data;
};

export const updateAdminSupportService = async (id: string, payload: FormData): Promise<ApiSuccess<AdminSupportTicketRes>> => {
    const { data } = await mainApi.post(`/admin/supports/${id}`, payload);
    if (!data.success) throw data;
    return data;
};

export const deleteAdminSupportService = async (ids: string[], force: boolean): Promise<ApiSuccess<null>> => {
    const { data } = await mainApi.delete(`/admin/supports`, { params: { force }, data: { ids } });
    if (!data.success) throw data;
    return data;
}

export const getAdminSupportMessagesService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<AdminSupportMessageRes>> => {
    const { data } = await mainApi.get(`/admin/supports/${id}/messages`, { params });
    if (!data.success) throw data;
    return data;
};

export const createAdminSupportMessageService = async (id: string, payload: FormData | AdminSupportMessageReq): Promise<ApiSuccess<AdminSupportMessageRes>> => {
    const { data } = await mainApi.post(`/admin/supports/${id}/messages`, payload);
    if (!data.success) throw data;
    return data;
};
