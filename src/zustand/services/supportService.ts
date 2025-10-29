import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import {
    SupportMessageReq,
    SupportMessageRes,
    SupportTicketReq,
    SupportTicketRes,
    SupportTicketUpdateReq,
} from "../types/supportT";

export const getSupportsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<SupportTicketRes>> => {
    const { data } = await mainApi.get("/staff/supports", { params });
    if (!data.success) throw data;
    return data;
};

export const getSupportService = async (id: string): Promise<ApiSuccess<SupportTicketRes>> => {
    const { data } = await mainApi.get(`/staff/supports/${id}`);
    if (!data.success) throw data;
    return data;
};

export const createSupportService = async (payload: FormData | SupportTicketReq): Promise<ApiSuccess<SupportTicketRes>> => {
    const { data } = await mainApi.post("/staff/supports", payload);
    if (!data.success) throw data;
    return data;
};

export const updateSupportService = async (id: string, payload: FormData | SupportTicketUpdateReq): Promise<ApiSuccess<SupportTicketRes>> => {
    const { data } = await mainApi.post(`/staff/supports/${id}`, payload);
    if (!data.success) throw data;
    return data;
};

export const getSupportMessagesService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<SupportMessageRes>> => {
    const { data } = await mainApi.get(`/staff/supports/${id}/messages`, { params });
    if (!data.success) throw data;
    return data;
};

export const createSupportMessageService = async (id: string, payload: FormData | SupportMessageReq): Promise<ApiSuccess<SupportMessageRes>> => {
    const { data } = await mainApi.post(`/staff/supports/${id}/messages`, payload);
    if (!data.success) throw data;
    return data;
};
