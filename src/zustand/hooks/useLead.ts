import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    LeadReq,
    LeadRes,
    LeadDetailMediaRes,
    LeadDetailNoteRes,
    LeadDetailWozRes,
    LeadDetailSummaryRes,
    LeadDetailActivityRes
} from "../types/leadT";
import {
    createLeadService,
    deleteLeadService,
    getLeadsService,
    getLeadService,
    updateLeadService,
    getLeadDetailMediaService,
    deleteLeadDetailMediaService,
    getLeadDetailNoteService,
    getLeadDetailWozService,
    createLeadDetailMediaService,
    createLeadDetailNoteService,
    getLeadDetailSummaryService,
    getLeadDetailActivitiesService
} from "../services/leadService";

export const useGetLeads = (params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<LeadRes>, ApiError>({
        queryKey: ['leads', params],
        queryFn: () => getLeadsService(params),
    });
};

export const useGetLead = (id: string) => {
    return useQuery<ApiSuccess<LeadRes>, ApiError>({
        queryKey: ['lead', id],
        queryFn: () => getLeadService(id),
        enabled: !!id,
    });
};

export const useCreateLead = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadRes>, ApiError, LeadReq>({
        mutationFn: createLeadService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
        },
    });
};

export const useUpdateLead = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadRes>, ApiError, { id: string; formData: Partial<LeadReq> }>({
        mutationFn: updateLeadService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
        },
    });
};

export const useDeleteLead = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadRes[]>, ApiError, { ids: string[]; force: boolean }>({
        mutationFn: ({ ids, force }) => deleteLeadService(ids, force),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
        },
    });
};

export const useGetLeadDetailMedia = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<LeadDetailMediaRes>, ApiError>({
        queryKey: ['leadDetailMedia', id, params],
        queryFn: () => getLeadDetailMediaService(id, params),
        enabled: !!id,
    });
};

export const useCreateLeadDetailMedia = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadDetailMediaRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: ({ id, formData }) => createLeadDetailMediaService(id, formData),
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['leadDetailMedia', id] });
        },
    });
};

export const useDeleteLeadDetailMedia = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadDetailMediaRes[]>, ApiError, { leadId: string; ids: string[] }>({
        mutationFn: ({ leadId, ids }) => deleteLeadDetailMediaService(leadId, ids),
        onSuccess: (res, { leadId }) => {
            queryClient.invalidateQueries({ queryKey: ['leadDetailMedia', leadId] });
        },
    });
};


export const useGetLeadDetailNote = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<LeadDetailNoteRes>, ApiError>({
        queryKey: ['leadDetailNote', id, params],
        queryFn: () => getLeadDetailNoteService(id, params),
        enabled: !!id,
    });
};

export const useCreateLeadDetailNote = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadDetailNoteRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: ({ id, formData }) => createLeadDetailNoteService(id, formData),
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['leadDetailNote', id] });
        },
    });
};

export const useGetLeadDetailWoz = (id: string) => {
    return useQuery<ApiSuccess<LeadDetailWozRes[]>, ApiError>({
        queryKey: ['leadDetailWoz', id],
        queryFn: () => getLeadDetailWozService(id),
        enabled: !!id,
    });
};

export const useGetLeadDetailSummary = (id: string) => {
    return useQuery<ApiSuccess<LeadDetailSummaryRes>, ApiError>({
        queryKey: ['leadDetailSummary', id],
        queryFn: () => getLeadDetailSummaryService(id),
        enabled: !!id,
    });
};

export const useGetLeadDetailActivities = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<LeadDetailActivityRes>, ApiError>({
        queryKey: ['leadDetailActivities', id, params],
        queryFn: () => getLeadDetailActivitiesService(id, params),
        enabled: !!id,
    });
};