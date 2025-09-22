import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { InvoiceRes, InvoiceSummaryRes, InvoiceCreditRes, InvoiceSendRes } from "../types/invoiceT";
import { appendIfExists } from "@/utils/dataTransform";

export const getInvoicesService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<InvoiceRes>> => {
    const { data } = await mainApi.get("/invoices", { params });
    if (!data.success) throw data;
    return data;
};

export const getInvoiceService = async (id: string): Promise<ApiSuccess<InvoiceRes>> => {
    const { data } = await mainApi.get(`/invoices/${id}`);
    if (!data.success) throw data;
    return data;
};

export const createInvoiceService = async (formData: FormData): Promise<ApiSuccess<InvoiceRes>> => {
    const { data } = await mainApi.post("/invoices", formData);
    if (!data.success) throw data;
    return data;
};

export const updateInvoiceService = async ({ id, formData }: { id: string, formData: FormData }): Promise<ApiSuccess<InvoiceRes>> => {
    const { data } = await mainApi.post(`/invoices/${id}`, formData);
    if (!data.success) throw data;
    return data;
};

export const deleteInvoiceService = async (ids: string[], force: boolean): Promise<ApiSuccess<InvoiceRes[]>> => {
    const { data } = await mainApi.delete(`/invoices`, {
        params: { force },
        data: { ids }
    });
    if (!data.success) throw data;
    return data;
};

export const getInvoiceSummaryService = async (): Promise<ApiSuccess<InvoiceSummaryRes>> => {
    const { data } = await mainApi.get("/invoices/summary");
    if (!data.success) throw data;
    return data;
};

export const creditInvoiceService = async ({ id, type }: { id: string, type: "full" | "partial" }): Promise<ApiSuccess<InvoiceCreditRes>> => {
    const { data } = await mainApi.post(`/invoices/${id}/credit`, { type });
    if (!data.success) throw data;
    return data;
};

export const sendInvoiceService = async (data: { id: string, email: string, subject: string, message: string }): Promise<ApiSuccess<InvoiceSendRes>> => {
    const { data: response } = await mainApi.post(`/invoices/${data.id}/send`, data);
    if (!response.success) throw response;
    return response;
};

// Portal
export const getInvoicesPortalService = async (leadId: string, params: ParamGlobal): Promise<ApiSuccessPaginated<InvoiceRes>> => {
    const { data } = await mainApi.get(`/portal/lead/${leadId}/invoices`, { params });
    if (!data.success) throw data;
    return data;
};

export const getInvoicePortalService = async (leadId: string, invoiceId: string): Promise<ApiSuccess<InvoiceRes>> => {
    const { data } = await mainApi.get(`/portal/lead/${leadId}/invoice/${invoiceId}`);
    if (!data.success) throw data;
    return data;
};

export const revisionInvoicePortalService = async (leadId: string, invoiceId: string, formData: FormData): Promise<ApiSuccess<InvoiceRes>> => {
    const { data } = await mainApi.post(`/portal/lead/${leadId}/invoice/${invoiceId}/revision`, formData);
    if (!data.success) throw data;
    return data;
};

export const acceptInvoicePortalService = async (leadId: string, invoiceId: string, formData: FormData): Promise<ApiSuccess<InvoiceRes>> => {
    appendIfExists(formData, "status", "accepted");
    const { data } = await mainApi.post(`/portal/lead/${leadId}/invoice/${invoiceId}/status`, formData);
    if (!data.success) throw data;
    return data;
};

export const rejectInvoicePortalService = async (leadId: string, invoiceId: string, formData: FormData): Promise<ApiSuccess<InvoiceRes>> => {
    appendIfExists(formData, "status", "rejected");
    const { data } = await mainApi.post(`/portal/lead/${leadId}/invoice/${invoiceId}/status`, formData);
    if (!data.success) throw data;
    return data;
};

export const downloadInvoicePortalService = async (
    leadId: string,
    invoiceId: string
): Promise<{ blob: Blob; filename?: string }> => {
    const res = await mainApi.get(
        `/portal/lead/${leadId}/invoice/${invoiceId}/download`,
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