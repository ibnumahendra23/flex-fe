import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { QuotationRes, quotationStatusMap } from "../types/quotationT";
import { appendIfExists } from "@/utils/dataTransform";

export const getQuotationsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<QuotationRes>> => {
    const { data } = await mainApi.get("/quotes", { params });
    if (!data.success) throw data;
    return data;
};

export const getQuotationService = async (id: string): Promise<ApiSuccess<QuotationRes>> => {
    const { data } = await mainApi.get(`/quotes/${id}`);
    if (!data.success) throw data;
    return data;
};

export const createQuotationService = async (formData: FormData): Promise<ApiSuccess<QuotationRes>> => {
    const { data } = await mainApi.post("/quotes", formData);
    if (!data.success) throw data;
    return data;
};

export const updateQuotationService = async ({ id, formData }: { id: string, formData: Partial<FormData> }): Promise<ApiSuccess<QuotationRes>> => {
    const { data } = await mainApi.post(`/quotes/${id}`, formData);
    if (!data.success) throw data;
    return data;
};

export const deleteQuotationService = async (ids: string[], force: boolean): Promise<ApiSuccess<QuotationRes[]>> => {
    const { data } = await mainApi.delete(`/quotes`, {
        params: { force },
        data: { ids }
    });
    if (!data.success) throw data;
    return data;
};

// Portal
export const getQuotationsPortalService = async (leadId: string, params: ParamGlobal): Promise<ApiSuccessPaginated<QuotationRes>> => {
    const { data } = await mainApi.get(`/portal/lead/${leadId}/quotes`, { params });
    if (!data.success) throw data;
    return data;
}

export const getQuotationPortalService = async (leadId: string, quoteId: string): Promise<ApiSuccess<QuotationRes>> => {
    const { data } = await mainApi.get(`/portal/lead/${leadId}/quote/${quoteId}`);
    if (!data.success) throw data;
    return data;
};

export const revisionQuotationPortalService = async (leadId: string, quoteId: string, formData: FormData): Promise<ApiSuccess<QuotationRes>> => {
    const { data } = await mainApi.post(`/portal/lead/${leadId}/quote/${quoteId}/revision`, formData);
    if (!data.success) throw data;
    return data;
}

export const acceptQuotationPortalService = async (leadId: string, quoteId: string, formData: FormData): Promise<ApiSuccess<QuotationRes>> => {
    appendIfExists(formData, "status", quotationStatusMap.accepted.value);
    const { data } = await mainApi.post(`/portal/lead/${leadId}/quote/${quoteId}/status`, formData);
    if (!data.success) throw data;
    return data;
}

export const rejectQuotationPortalService = async (leadId: string, quoteId: string, formData: FormData): Promise<ApiSuccess<QuotationRes>> => {
    appendIfExists(formData, "status", quotationStatusMap.rejected.value);
    const { data } = await mainApi.post(`/portal/lead/${leadId}/quote/${quoteId}/status`, formData);
    if (!data.success) throw data;
    return data;
}

export const downloadQuotationPortalService = async (
    leadId: string,
    quoteId: string
): Promise<{ blob: Blob; filename?: string }> => {
    const res = await mainApi.get(
        `/portal/lead/${leadId}/quote/${quoteId}/download`,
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