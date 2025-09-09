import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { LeadReq, LeadRes, LeadDetailMediaRes, LeadDetailNoteRes, LeadDetailWozRes, LeadDetailSummaryRes, LeadDetailActivityRes } from "../types/leadT";

export const getLeadsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<LeadRes>> => {
    const { data } = await mainApi.get("/lead", { params });
    if (!data.success) throw data;
    return data;
};

export const getLeadService = async (id: string): Promise<ApiSuccess<LeadRes>> => {
    const { data } = await mainApi.get(`/lead/${id}`);
    if (!data.success) throw data;
    return data;
};

export const createLeadService = async (formData: LeadReq): Promise<ApiSuccess<LeadRes>> => {
    const { data } = await mainApi.post("/lead", formData);
    if (!data.success) throw data;
    return data;
};

export const updateLeadService = async ({ id, formData }: { id: string, formData: Partial<LeadReq> }): Promise<ApiSuccess<LeadRes>> => {
    const { data } = await mainApi.put(`/lead/${id}`, formData);
    if (!data.success) throw data;
    return data;
};

export const deleteLeadService = async (ids: string[], force: boolean): Promise<ApiSuccess<LeadRes[]>> => {
    const { data } = await mainApi.delete(`/lead`, {
        params: { force },
        data: { ids }
    });
    if (!data.success) throw data;
    return data;
};

export const getLeadDetailMediaService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<LeadDetailMediaRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/documents`, { params });
    if (!data.success) throw data;
    return data;
};

export const createLeadDetailMediaService = async (id: string, formData: FormData): Promise<ApiSuccess<LeadDetailMediaRes>> => {
    const { data } = await mainApi.post(`/lead/${id}/documents`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    if (!data.success) throw data;
    return data;
};

export const deleteLeadDetailMediaService = async (leadId: string, ids: string[]): Promise<ApiSuccess<LeadDetailMediaRes[]>> => {
    const { data } = await mainApi.delete(`/lead/${leadId}/documents`, {
        data: { ids }
    });
    if (!data.success) throw data;
    return data;
};

export const getLeadDetailNoteService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<LeadDetailNoteRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/notes`, { params });
    if (!data.success) throw data;
    return data;
};

export const createLeadDetailNoteService = async (id: string, formData: FormData): Promise<ApiSuccess<LeadDetailNoteRes>> => {
    const { data } = await mainApi.post(`/lead/${id}/notes`, formData);
    if (!data.success) throw data;
    return data;
};

export const getLeadDetailWozService = async (id: string): Promise<ApiSuccess<LeadDetailWozRes[]>> => {
    const { data } = await mainApi.get(`/lead/${id}/woz-value`);
    if (!data.success) throw data;
    return data;
};

export const getLeadDetailSummaryService = async (id: string): Promise<ApiSuccess<LeadDetailSummaryRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/summary`);
    if (!data.success) throw data;
    return data;
};

export const getLeadDetailActivitiesService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<LeadDetailActivityRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/activities`, { params });
    if (!data.success) throw data;
    return data;
};
