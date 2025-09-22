import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { WorkAgreementRes, WorkAgreementTemplateReq, WorkAgreementTemplateRes } from "../types/workAgreementT";
import { appendIfExists } from "@/utils/dataTransform";

export const getWorkAgreementsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<WorkAgreementRes>> => {
    const { data } = await mainApi.get("/agreements", { params });
    if (!data.success) throw data;
    return data;
};

export const getWorkAgreementService = async (id: string): Promise<ApiSuccess<WorkAgreementRes>> => {
    const { data } = await mainApi.get(`/agreements/${id}`);
    if (!data.success) throw data;
    return data;
};

export const createWorkAgreementService = async (formData: FormData): Promise<ApiSuccess<WorkAgreementRes>> => {
    const { data } = await mainApi.post("/agreements", formData);
    if (!data.success) throw data;
    return data;
};

export const updateWorkAgreementService = async ({ id, formData }: { id: string, formData: Partial<FormData> }): Promise<ApiSuccess<WorkAgreementRes>> => {
    const { data } = await mainApi.post(`/agreements/${id}`, formData);
    if (!data.success) throw data;
    return data;
};

export const deleteWorkAgreementService = async (ids: string[], force: boolean): Promise<ApiSuccess<WorkAgreementRes[]>> => {
    const { data } = await mainApi.delete(`/agreements`, {
        params: { force },
        data: { ids }
    });
    if (!data.success) throw data;
    return data;
};


export const getWorkAgreementTemplateService = async (): Promise<ApiSuccess<WorkAgreementTemplateRes>> => {
    const { data } = await mainApi.get('/setting/work-agreement');
    if (!data.success) throw data;
    return data;
};

export const updateWorkAgreementTemplateService = async (formData: Partial<WorkAgreementTemplateReq>): Promise<ApiSuccess<WorkAgreementTemplateRes>> => {
    const { data } = await mainApi.patch('/setting/work-agreement', formData);
    if (!data.success) throw data;
    return data;
};


// Portal
export const getWorkAgreementsPortalService = async (leadId: string, params: ParamGlobal): Promise<ApiSuccessPaginated<WorkAgreementRes>> => {
    const { data } = await mainApi.get(`/portal/lead/${leadId}/agreements`, { params });
    if (!data.success) throw data;
    return data;
};

export const getWorkAgreementPortalService = async (leadId: string, agreementId: string): Promise<ApiSuccess<WorkAgreementRes>> => {
    const { data } = await mainApi.get(`/portal/lead/${leadId}/agreement/${agreementId}`);
    if (!data.success) throw data;
    return data;
};

export const revisionWorkAgreementPortalService = async (leadId: string, agreementId: string, formData: FormData): Promise<ApiSuccess<WorkAgreementRes>> => {
    const { data } = await mainApi.post(`/portal/lead/${leadId}/agreement/${agreementId}/revision`, formData);
    if (!data.success) throw data;
    return data;
};

export const acceptWorkAgreementPortalService = async (leadId: string, agreementId: string, formData: FormData): Promise<ApiSuccess<WorkAgreementRes>> => {
    appendIfExists(formData, "status", "accepted");
    const { data } = await mainApi.post(`/portal/lead/${leadId}/agreement/${agreementId}/status`, formData);
    if (!data.success) throw data;
    return data;
};

export const rejectWorkAgreementPortalService = async (leadId: string, agreementId: string, formData: FormData): Promise<ApiSuccess<WorkAgreementRes>> => {
    appendIfExists(formData, "status", "rejected");
    const { data } = await mainApi.post(`/portal/lead/${leadId}/agreement/${agreementId}/status`, formData);
    if (!data.success) throw data;
    return data;
};

export const downloadWorkAgreementPortalService = async (
    leadId: string,
    agreementId: string
): Promise<{ blob: Blob; filename?: string }> => {
    const res = await mainApi.get(
        `/portal/lead/${leadId}/agreement/${agreementId}/download`,
        {
            responseType: "blob",
            headers: { Accept: "application/pdf" },
        }
    );

    const cd = res.headers?.["content-disposition"] as string | undefined;
    let filename: string | undefined;
    if (cd) {
        const m = /filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i.exec(cd);
        if (m && m[1]) filename = decodeURIComponent(m[1]);
    }

    return { blob: res.data as Blob, filename };
};