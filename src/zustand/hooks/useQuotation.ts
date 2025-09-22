import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { QuotationRes, } from "../types/quotationT";
import {
    createQuotationService,
    deleteQuotationService,
    getQuotationsService,
    getQuotationService,
    updateQuotationService,
    getQuotationPortalService,
    getQuotationsPortalService,
    revisionQuotationPortalService,
    acceptQuotationPortalService,
    rejectQuotationPortalService,
    downloadQuotationPortalService
} from "../services/quotationService";
import { useNavigate } from "react-router-dom";

export const useGetQuotations = (params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<QuotationRes>, ApiError>({
        queryKey: ['quotes', params],
        queryFn: () => getQuotationsService(params),
    });
};

export const useGetQuotation = (id: string) => {
    return useQuery<ApiSuccess<QuotationRes>, ApiError>({
        queryKey: ['quote', id],
        queryFn: () => getQuotationService(id),
        enabled: !!id,
    });
};

export const useCreateQuotation = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    return useMutation<ApiSuccess<QuotationRes>, ApiError, FormData>({
        mutationFn: createQuotationService,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['quotes'] });
            navigate('/quotes');
        },
    });
};

export const useUpdateQuotation = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<QuotationRes>, ApiError, { id: string; formData: Partial<FormData> }>({
        mutationFn: updateQuotationService,
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['quotes'] });
            queryClient.invalidateQueries({ queryKey: ['quote', id] });
        },
    });
};

export const useDeleteQuotation = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<QuotationRes[]>, ApiError, { ids: string[]; force: boolean }>({
        mutationFn: ({ ids, force }) => deleteQuotationService(ids, force),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quotes'] });
        },
    });
};

// Portal
export const useGetQuotationsPortal = (leadId: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<QuotationRes>, ApiError>({
        queryKey: ['portal', 'lead', leadId, 'quotes', params],
        queryFn: () => getQuotationsPortalService(leadId, params),
        enabled: !!leadId,
    });
};

export const useGetQuotationPortal = (leadId: string, quoteId: string) => {
    return useQuery<ApiSuccess<QuotationRes>, ApiError>({
        queryKey: ['portal', 'lead', leadId, 'quote', quoteId],
        queryFn: () => getQuotationPortalService(leadId, quoteId),
        enabled: !!leadId && !!quoteId,
    });
};

export const useRevisionQuotationPortal = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<QuotationRes>, ApiError, { leadId: string; quoteId: string; formData: FormData }>({
        mutationFn: ({ leadId, quoteId, formData }) => revisionQuotationPortalService(leadId, quoteId, formData),
        onSuccess: (res, { leadId, quoteId }) => {
            queryClient.invalidateQueries({ queryKey: ['portal', 'lead', leadId, 'quote', quoteId] });
        },
    });
};

export const useAcceptQuotationPortal = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<QuotationRes>, ApiError, { leadId: string; quoteId: string; formData: FormData }>({
        mutationFn: ({ leadId, quoteId, formData }) => acceptQuotationPortalService(leadId, quoteId, formData),
        onSuccess: (res, { leadId, quoteId }) => {
            queryClient.invalidateQueries({ queryKey: ['portal', 'lead', leadId, 'quote', quoteId] });
        },
    });
};

export const useRejectQuotationPortal = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<QuotationRes>, ApiError, { leadId: string; quoteId: string; formData: FormData }>({
        mutationFn: ({ leadId, quoteId, formData }) => rejectQuotationPortalService(leadId, quoteId, formData),
        onSuccess: (res, { leadId, quoteId }) => {
            queryClient.invalidateQueries({ queryKey: ['portal', 'lead', leadId, 'quote', quoteId] });
        },
    });
};

export const useDownloadQuotationPortal = () => {
    return useMutation<
        { blob: Blob; filename?: string },
        ApiError,
        { leadId: string; quoteId: string }
    >({
        mutationFn: ({ leadId, quoteId }) =>
            downloadQuotationPortalService(leadId, quoteId),
    });
};