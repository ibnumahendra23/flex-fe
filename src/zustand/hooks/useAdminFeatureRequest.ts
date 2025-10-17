import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    AdminFeatureRequestCommentRes,
    AdminFeatureRequestDeleteReq,
    AdminFeatureRequestRes,
    AdminFeatureRequestUpdateReq,
} from "@/zustand/types/adminFeatureRequestT";
import {
    deleteAdminFeatureRequestsService,
    getAdminFeatureRequestCommentsService,
    getAdminFeatureRequestService,
    getAdminFeatureRequestsService,
    updateAdminFeatureRequestService,
} from "@/zustand/services/adminFeatureRequestService";

const ADMIN_FEATURE_REQUESTS_KEY = ["admin-feature-requests"] as const;
const ADMIN_FEATURE_REQUEST_COMMENTS_KEY = ["admin-feature-request-comments"] as const;

export const useGetAdminFeatureRequests = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminFeatureRequestRes>, ApiError>({
        queryKey: [...ADMIN_FEATURE_REQUESTS_KEY, params],
        queryFn: () => getAdminFeatureRequestsService(params),
    });

export const useGetAdminFeatureRequest = (id: string) =>
    useQuery<ApiSuccess<AdminFeatureRequestRes>, ApiError>({
        queryKey: [...ADMIN_FEATURE_REQUESTS_KEY, id],
        queryFn: () => getAdminFeatureRequestService(id),
        enabled: Boolean(id),
    });

export const useUpdateAdminFeatureRequest = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminFeatureRequestRes>, ApiError, { id: string; payload: FormData | AdminFeatureRequestUpdateReq }>({
        mutationFn: ({ id, payload }) => updateAdminFeatureRequestService(id, payload),
        onSuccess: (_res, variables) => {
            queryClient.invalidateQueries({ queryKey: ADMIN_FEATURE_REQUESTS_KEY });
            queryClient.invalidateQueries({ queryKey: [...ADMIN_FEATURE_REQUESTS_KEY, variables.id] });
        },
    });
};

export const useDeleteAdminFeatureRequests = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<null>, ApiError, { ids: string[]; force: boolean }>({
        mutationFn: ({ ids, force }) => deleteAdminFeatureRequestsService(ids, force),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_FEATURE_REQUESTS_KEY });
        },
    });
};

export const useGetAdminFeatureRequestComments = (id: string, params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminFeatureRequestCommentRes>, ApiError>({
        queryKey: [...ADMIN_FEATURE_REQUEST_COMMENTS_KEY, id, params],
        queryFn: () => getAdminFeatureRequestCommentsService(id, params),
        enabled: Boolean(id),
    });
