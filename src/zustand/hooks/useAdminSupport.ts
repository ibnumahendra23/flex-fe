import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    AdminSupportMessageReq,
    AdminSupportMessageRes,
    AdminSupportTicketReq,
    AdminSupportTicketRes,
    AdminSupportTicketUpdateReq,
} from "@/zustand/types/adminSupportT";
import {
    createAdminSupportMessageService,
    createAdminSupportService,
    getAdminSupportMessagesService,
    getAdminSupportsService,
    getAdminSupportService,
    updateAdminSupportService,
    deleteAdminSupportService,
} from "@/zustand/services/adminSupportService";

const ADMIN_SUPPORT_KEY = ["admin-supports"] as const;
const ADMIN_SUPPORT_MESSAGES_KEY = ["admin-support-messages"] as const;

export const useGetAdminSupports = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminSupportTicketRes>, ApiError>({
        queryKey: [...ADMIN_SUPPORT_KEY, params],
        queryFn: () => getAdminSupportsService(params),
    });

export const useGetAdminSupport = (id: string) =>
    useQuery<ApiSuccess<AdminSupportTicketRes>, ApiError>({
        queryKey: [...ADMIN_SUPPORT_KEY, id],
        queryFn: () => getAdminSupportService(id),
        enabled: Boolean(id),
    });

export const useCreateAdminSupport = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminSupportTicketRes>, ApiError, FormData | AdminSupportTicketReq>({
        mutationFn: createAdminSupportService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_SUPPORT_KEY });
        },
    });
};

export const useUpdateAdminSupport = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminSupportTicketRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: ({ id, formData }) => updateAdminSupportService(id, formData),
        onSuccess: (_res, variables) => {
            queryClient.invalidateQueries({ queryKey: ADMIN_SUPPORT_KEY });
            queryClient.invalidateQueries({ queryKey: [...ADMIN_SUPPORT_MESSAGES_KEY, variables.id] });
        },
    });
};

export const useDeleteAdminSupport = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<null>, ApiError, { ids: string[]; force: boolean }>({
        mutationFn: ({ ids, force }) => deleteAdminSupportService(ids, force),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_SUPPORT_KEY });
        },
    });
};

export const useGetAdminSupportMessages = (id: string, params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminSupportMessageRes>, ApiError>({
        queryKey: [...ADMIN_SUPPORT_MESSAGES_KEY, id, params],
        queryFn: () => getAdminSupportMessagesService(id, params),
        enabled: Boolean(id),
    });

export const useCreateAdminSupportMessage = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminSupportMessageRes>, ApiError, { id: string; formData: FormData | AdminSupportMessageReq }>({
        mutationFn: ({ id, formData }) => createAdminSupportMessageService(id, formData),
        onSuccess: (_res, variables) => {
            queryClient.invalidateQueries({ queryKey: [...ADMIN_SUPPORT_MESSAGES_KEY, variables.id] });
        },
    });
};
