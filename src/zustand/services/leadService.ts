import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { LeadReq, LeadRes, LeadMediaRes, LeadNoteRes, LeadWozRes, LeadSummaryRes, LeadActivityRes, LeadReviewRes } from "../types/leadT";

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

export const getLeadMediaService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<LeadMediaRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/documents`, { params });
    if (!data.success) throw data;
    return data;
};

export const createLeadMediaService = async (id: string, formData: FormData): Promise<ApiSuccess<LeadMediaRes>> => {
    const { data } = await mainApi.post(`/lead/${id}/documents`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    if (!data.success) throw data;
    return data;
};

export const deleteLeadMediaService = async (id: string, ids: string[]): Promise<ApiSuccess<LeadMediaRes[]>> => {
    const { data } = await mainApi.delete(`/lead/${id}/documents`, {
        data: { ids }
    });
    if (!data.success) throw data;
    return data;
};

// Lead Detail
export const getLeadNotesService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<LeadNoteRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/notes`, { params });
    if (!data.success) throw data;
    return data;
};

export const createLeadNoteService = async (id: string, formData: FormData): Promise<ApiSuccess<LeadNoteRes>> => {
    const { data } = await mainApi.post(`/lead/${id}/notes`, formData);
    if (!data.success) throw data;
    return data;
};

export const updateLeadNoteService = async (id: string, noteId: string, formData: FormData): Promise<ApiSuccess<LeadNoteRes>> => {
    const { data } = await mainApi.put(`/lead/${id}/notes/${noteId}`, formData);
    if (!data.success) throw data;
    return data;
};

export const deleteLeadNoteService = async (id: string, noteId: string[]): Promise<ApiSuccess<LeadNoteRes>> => {
    const { data } = await mainApi.delete(`/lead/${id}/notes`, {
        data: { ids: noteId }
    });

    if (!data.success) throw data;
    return data;
};

export const getLeadWozService = async (id: string): Promise<ApiSuccess<LeadWozRes[]>> => {
    const { data } = await mainApi.get(`/lead/${id}/woz-value`);
    if (!data.success) throw data;
    return data;
};

export const getLeadSummaryService = async (id: string): Promise<ApiSuccess<LeadSummaryRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/summary`);
    if (!data.success) throw data;
    return data;
};

export const getLeadRecentActivitiesService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<LeadActivityRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/activities`, { params });
    if (!data.success) throw data;
    return data;
};

export const getLeadReviewsService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<LeadReviewRes>> => {
    const { data } = await mainApi.get(`/lead/${id}/review`, { params });
    if (!data.success) throw data;
    return data;
};
