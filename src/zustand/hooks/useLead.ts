import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    LeadReq,
    LeadRes,
    LeadMediaRes,
    LeadNoteRes,
    LeadWozRes,
    LeadSummaryRes,
    LeadActivityRes,
    LeadReviewRes
} from "../types/leadT";
import {
    createLeadService,
    deleteLeadService,
    getLeadsService,
    getLeadService,
    updateLeadService,
    getLeadMediaService,
    deleteLeadMediaService,
    getLeadNotesService,
    getLeadWozService,
    createLeadMediaService,
    createLeadNoteService,
    updateLeadNoteService,
    deleteLeadNoteService,
    getLeadSummaryService,
    getLeadRecentActivitiesService,
    getLeadReviewsService
} from "../services/leadService";
import { QuotationRes } from "../types/quotationT";
import { getQuotationsService } from "../services/quotationService";
import { getInvoicesService } from "../services/invoiceService";
import { InvoiceRes } from "../types/invoiceT";
import { WorkAgreementRes } from "../types/workAgreementT";
import { getWorkAgreementsService } from "../services/workAgreementService";
import { ProjectRes } from "../types/projectT";
import { getProjectsService } from "../services/projectService";
import { AppointmentRes } from "../types/appointmentT";
import { getAppointmentsService } from "../services/appointmentService";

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

export const useGetLeadMedia = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<LeadMediaRes>, ApiError>({
        queryKey: ['leadMedia', id, params],
        queryFn: () => getLeadMediaService(id, params),
        enabled: !!id,
    });
};

export const useCreateLeadMedia = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadMediaRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: ({ id, formData }) => createLeadMediaService(id, formData),
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['leadMedia', id] });
        },
    });
};

export const useDeleteLeadMedia = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadMediaRes[]>, ApiError, { id: string; ids: string[] }>({
        mutationFn: ({ id, ids }) => deleteLeadMediaService(id, ids),
        onSuccess: (res, { id, ids }) => {
            queryClient.invalidateQueries({ queryKey: ['leadMedia', id] });
        },
    });
};

// Lead Detail
export const useGetLeadNotes = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<LeadNoteRes>, ApiError>({
        queryKey: ['leadNote', id, params],
        queryFn: () => getLeadNotesService(id, params),
        enabled: !!id,
    });
};

export const useCreateLeadNote = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadNoteRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: ({ id, formData }) => createLeadNoteService(id, formData),
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['leadNote', id] });
        },
    });
};

export const useUpdateLeadNote = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadNoteRes>, ApiError, { id: string; noteId: string; formData: FormData }>({
        mutationFn: ({ id, noteId, formData }) => updateLeadNoteService(id, noteId, formData),
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['leadNote', id] });
        },
    });
};

export const useDeleteLeadNote = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<LeadNoteRes>, ApiError, { id: string; noteId: string[] }>({
        mutationFn: ({ id, noteId }) => deleteLeadNoteService(id, noteId),
        onSuccess: (res, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['leadNote', id] });
        },
    });
};

export const useGetLeadWoz = (id: string) => {
    return useQuery<ApiSuccess<LeadWozRes[]>, ApiError>({
        queryKey: ['leadWoz', id],
        queryFn: () => getLeadWozService(id),
        enabled: !!id,
    });
};

export const useGetLeadSummary = (id: string) => {
    return useQuery<ApiSuccess<LeadSummaryRes>, ApiError>({
        queryKey: ['leadSummary', id],
        queryFn: () => getLeadSummaryService(id),
        enabled: !!id,
    });
};

export const useGetLeadRecentActivities = (id: string) => {
    return useQuery<ApiSuccessPaginated<LeadActivityRes>, ApiError>({
        queryKey: ['leadRecentActivities', id],
        queryFn: () => getLeadRecentActivitiesService(id, {
            page: 1,
            per_page: 3,
        }),
        enabled: !!id,
    });
};

export const useGetLeadReviews = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<LeadReviewRes>, ApiError>({
        queryKey: ['leadReviews', id, params],
        queryFn: () => getLeadReviewsService(id, params),
        enabled: !!id,
    });
};

export const useGetLeadRecentQuotations = (id: string) => {
    return useQuery<ApiSuccessPaginated<QuotationRes>, ApiError>({
        queryKey: ['leadRecentQuotations', id],
        queryFn: () => getQuotationsService({
            page: 1,
            per_page: 3,
            lead: id ?? ""
        }),
        enabled: !!id,
    });
};

export const useGetLeadQuotations = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<QuotationRes>, ApiError>({
        queryKey: ['leadQuotations', id],
        queryFn: () => getQuotationsService({ lead: id, ...params }),
        enabled: !!id,
    });
};

export const useGetLeadInvoices = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<InvoiceRes>, ApiError>({
        queryKey: ['leadInvoices', id],
        queryFn: () => getInvoicesService({ lead: id, ...params }),
        enabled: !!id,
    });
};

export const useGetLeadWorkAgreements = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<WorkAgreementRes>, ApiError>({
        queryKey: ['leadWorkAgreements', id],
        queryFn: () => getWorkAgreementsService({ lead: id, ...params }),
        enabled: !!id,
    });
};

export const getLeadAppointments = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<AppointmentRes>, ApiError>({
        queryKey: ['leadAppointments', id],
        queryFn: () => getAppointmentsService({ lead: id, ...params }),
        enabled: !!id,
    });
};

export const getLeadProjects = (id: string, params: ParamGlobal) => {
    return useQuery<ApiSuccessPaginated<ProjectRes>, ApiError>({
        queryKey: ['leadProjects', id],
        queryFn: () => getProjectsService({ lead: id, ...params }),
        enabled: !!id,
    });
};
