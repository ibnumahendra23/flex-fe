import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    FeatureRequestCommentReq,
    FeatureRequestCommentRes,
    FeatureRequestReactionReq,
    FeatureRequestReq,
    FeatureRequestRes,
} from "@/zustand/types/featureRequestT";
import {
    createFeatureRequestCommentService,
    createFeatureRequestService,
    deleteFeatureRequestService,
    getFeatureRequestCommentsService,
    getFeatureRequestService,
    getFeatureRequestsService,
    reactFeatureRequestService,
    updateFeatureRequestService,
} from "@/zustand/services/featureRequestService";

const FEATURE_REQUESTS_KEY = ["feature-requests"] as const;
const FEATURE_REQUEST_COMMENTS_KEY = ["feature-request-comments"] as const;

export const useGetFeatureRequests = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<FeatureRequestRes>, ApiError>({
        queryKey: [...FEATURE_REQUESTS_KEY, params],
        queryFn: () => getFeatureRequestsService(params),
    });

export const useGetFeatureRequest = (id: string) =>
    useQuery<ApiSuccess<FeatureRequestRes>, ApiError>({
        queryKey: [...FEATURE_REQUESTS_KEY, id],
        queryFn: () => getFeatureRequestService(id),
        enabled: Boolean(id),
    });

export const useCreateFeatureRequest = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<FeatureRequestRes>, ApiError, FeatureRequestReq>({
        mutationFn: createFeatureRequestService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY });
        },
    });
};

export const useUpdateFeatureRequest = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<FeatureRequestRes>, ApiError, { id: string; payload: Partial<FeatureRequestReq> & { status?: string } }>({
        mutationFn: ({ id, payload }) => updateFeatureRequestService(id, payload),
        onSuccess: (_res, variables) => {
            queryClient.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY });
            queryClient.invalidateQueries({ queryKey: [...FEATURE_REQUESTS_KEY, variables.id] });
        },
    });
};

export const useReactFeatureRequest = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<FeatureRequestRes>, ApiError, { id: string; payload: FeatureRequestReactionReq }>({
        mutationFn: ({ id, payload }) => reactFeatureRequestService(id, payload),
        onSuccess: (_res, variables) => {
            queryClient.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY });
            queryClient.invalidateQueries({ queryKey: [...FEATURE_REQUESTS_KEY, variables.id] });
        },
    });
};

export const useDeleteFeatureRequest = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<null>, ApiError, string>({
        mutationFn: deleteFeatureRequestService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY });
        },
    });
};

export const useGetFeatureRequestComments = (id: string, params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<FeatureRequestCommentRes>, ApiError>({
        queryKey: [...FEATURE_REQUEST_COMMENTS_KEY, id, params],
        queryFn: () => getFeatureRequestCommentsService(id, params),
        enabled: Boolean(id),
    });

export const useCreateFeatureRequestComment = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<FeatureRequestCommentRes>, ApiError, { id: string; payload: FeatureRequestCommentReq }>({
        mutationFn: ({ id, payload }) => createFeatureRequestCommentService(id, payload),
        onSuccess: (_res, variables) => {
            queryClient.invalidateQueries({ queryKey: [...FEATURE_REQUEST_COMMENTS_KEY, variables.id] });
            queryClient.invalidateQueries({ queryKey: [...FEATURE_REQUESTS_KEY, variables.id] });
        },
    });
};
