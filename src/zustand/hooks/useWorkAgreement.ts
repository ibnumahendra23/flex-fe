import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { WorkAgreementRes, WorkAgreementTemplateReq, WorkAgreementTemplateRes } from "../types/workAgreementT";
import {
    createWorkAgreementService,
    deleteWorkAgreementService,
    getWorkAgreementsService,
    getWorkAgreementService,
    updateWorkAgreementService,
    getWorkAgreementTemplateService,
    updateWorkAgreementTemplateService,
    getWorkAgreementPortalService,
    getWorkAgreementsPortalService,
    acceptWorkAgreementPortalService,
    rejectWorkAgreementPortalService,
    downloadWorkAgreementPortalService,
    revisionWorkAgreementPortalService
} from "../services/workAgreementService";
import { useNavigate } from "react-router-dom";

export const useGetWorkAgreements = (params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<WorkAgreementRes>, ApiError>({
        queryKey: ['agreements', params],
        queryFn: () => getWorkAgreementsService(params),
    });
};

export const useGetWorkAgreement = (id: string) => {
    return useQuery<ApiSuccess<WorkAgreementRes>, ApiError>({
        queryKey: ['agreement', id],
        queryFn: () => getWorkAgreementService(id),
        enabled: !!id,
    });
};

export const useCreateWorkAgreement = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    return useMutation<ApiSuccess<WorkAgreementRes>, ApiError, FormData>({
        mutationFn: createWorkAgreementService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['agreements'] });
            navigate('/work-agreements');
        },
    });
};

export const useUpdateWorkAgreement = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<WorkAgreementRes>, ApiError, { id: string; formData: Partial<FormData> }>({
        mutationFn: updateWorkAgreementService,
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['agreements'] });
            queryClient.invalidateQueries({ queryKey: ['agreement', id] });
        },
    });
};

export const useDeleteWorkAgreement = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<WorkAgreementRes[]>, ApiError, { ids: string[]; force: boolean }>({
        mutationFn: ({ ids, force }) => deleteWorkAgreementService(ids, force),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['agreements'] });
        },
    });
};


export const useGetWorkAgreementTemplate = (enabled: boolean) => {
    return useQuery<ApiSuccess<WorkAgreementTemplateRes>, ApiError>({
        queryKey: ['agreementTemplate'],
        queryFn: getWorkAgreementTemplateService,
        enabled,
    });
};

export const useUpdateWorkAgreementTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<WorkAgreementTemplateRes>, ApiError, Partial<WorkAgreementTemplateReq>>({
        mutationFn: updateWorkAgreementTemplateService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['agreementTemplate'] });
        },
    });
};


// Portal
export const useGetWorkAgreementsPortal = (leadId: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<WorkAgreementRes>, ApiError>({
        queryKey: ['portal', 'lead', leadId, 'agreements', params],
        queryFn: () => getWorkAgreementsPortalService(leadId, params),
        enabled: !!leadId,
    });
};

export const useGetWorkAgreementPortal = (leadId: string, agreementId: string) => {
    return useQuery<ApiSuccess<WorkAgreementRes>, ApiError>({
        queryKey: ['portal', 'lead', leadId, 'agreement', agreementId],
        queryFn: () => getWorkAgreementPortalService(leadId, agreementId),
        enabled: !!leadId && !!agreementId,
    });
};

export const useRevisionWorkAgreementPortal = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<WorkAgreementRes>, ApiError, { leadId: string; agreementId: string; formData: FormData }>({
        mutationFn: ({ leadId, agreementId, formData }) => revisionWorkAgreementPortalService(leadId, agreementId, formData),
        onSuccess: (res, { leadId, agreementId }) => {
            queryClient.invalidateQueries({ queryKey: ['portal', 'lead', leadId, 'agreement', agreementId] });
        },
    });
};

export const useAcceptWorkAgreementPortal = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<WorkAgreementRes>, ApiError, { leadId: string; agreementId: string; formData: FormData }>({
        mutationFn: ({ leadId, agreementId, formData }) => acceptWorkAgreementPortalService(leadId, agreementId, formData),
        onSuccess: (res, { leadId, agreementId }) => {
            queryClient.invalidateQueries({ queryKey: ['portal', 'lead', leadId, 'agreement', agreementId] });
        },
    });
};

export const useRejectWorkAgreementPortal = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<WorkAgreementRes>, ApiError, { leadId: string; agreementId: string; formData: FormData }>({
        mutationFn: ({ leadId, agreementId, formData }) => rejectWorkAgreementPortalService(leadId, agreementId, formData),
        onSuccess: (res, { leadId, agreementId }) => {
            queryClient.invalidateQueries({ queryKey: ['portal', 'lead', leadId, 'agreement', agreementId] });
        },
    });
};

export const useDownloadWorkAgreementPortal = () => {
    return useMutation<
        { blob: Blob; filename?: string },
        ApiError,
        { leadId: string; agreementId: string }
    >({
        mutationFn: ({ leadId, agreementId }) =>
            downloadWorkAgreementPortalService(leadId, agreementId),
    });
};
