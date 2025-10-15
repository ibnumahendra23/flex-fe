import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    SupportMessageReq,
    SupportMessageRes,
    SupportTicketReq,
    SupportTicketRes,
    SupportTicketUpdateReq,
} from "@/zustand/types/supportT";
import {
    createSupportMessageService,
    createSupportService,
    getSupportMessagesService,
    getSupportsService,
    getSupportService,
    updateSupportService,
} from "@/zustand/services/supportService";

const SUPPORT_KEY = ["supports"] as const;
const SUPPORT_MESSAGES_KEY = ["support-messages"] as const;

export const useGetSupports = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<SupportTicketRes>, ApiError>({
        queryKey: [...SUPPORT_KEY, params],
        queryFn: () => getSupportsService(params),
    });

export const useGetSupport = (id: string) =>
    useQuery<ApiSuccess<SupportTicketRes>, ApiError>({
        queryKey: [...SUPPORT_KEY, id],
        queryFn: () => getSupportService(id),
        enabled: Boolean(id),
    });

export const useCreateSupport = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<SupportTicketRes>, ApiError, FormData | SupportTicketReq>({
        mutationFn: createSupportService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SUPPORT_KEY });
        },
    });
};

export const useUpdateSupport = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<SupportTicketRes>, ApiError, { id: string; payload: FormData | SupportTicketUpdateReq }>({
        mutationFn: ({ id, payload }) => updateSupportService(id, payload),
        onSuccess: (_res, variables) => {
            queryClient.invalidateQueries({ queryKey: SUPPORT_KEY });
            queryClient.invalidateQueries({ queryKey: [...SUPPORT_MESSAGES_KEY, variables.id] });
        },
    });
};

export const useGetSupportMessages = (id: string, params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<SupportMessageRes>, ApiError>({
        queryKey: [...SUPPORT_MESSAGES_KEY, id, params],
        queryFn: () => getSupportMessagesService(id, params),
        enabled: Boolean(id),
    });

export const useCreateSupportMessage = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<SupportMessageRes>, ApiError, { id: string; payload: FormData | SupportMessageReq }>({
        mutationFn: ({ id, payload }) => createSupportMessageService(id, payload),
        onSuccess: (_res, variables) => {
            queryClient.invalidateQueries({ queryKey: [...SUPPORT_MESSAGES_KEY, variables.id] });
        },
    });
};
