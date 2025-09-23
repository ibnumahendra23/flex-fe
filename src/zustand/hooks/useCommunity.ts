import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { CommunityGroupRes, CommunityPostRes } from "@/zustand/types/communityT";
import {
    createCommunityPostService,
    getCommunityGroupsService,
    getCommunityPostService,
    getCommunityPostsService,
} from "@/zustand/services/communityService";

const COMMUNITY_GROUPS_KEY = ["community-groups"] as const;
const COMMUNITY_POSTS_KEY = ["community-posts"] as const;

export const useGetCommunityGroups = (params?: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<CommunityGroupRes>, ApiError>({
        queryKey: [...COMMUNITY_GROUPS_KEY, params],
        queryFn: () => getCommunityGroupsService(params),
    });

export const useGetCommunityPosts = (params?: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<CommunityPostRes>, ApiError>({
        queryKey: [...COMMUNITY_POSTS_KEY, params],
        queryFn: () => getCommunityPostsService(params),
    });

export const useGetCommunityPost = (id: string) =>
    useQuery<ApiSuccess<CommunityPostRes>, ApiError>({
        queryKey: [...COMMUNITY_POSTS_KEY, id],
        queryFn: () => getCommunityPostService(id),
        enabled: Boolean(id),
    });

export const useCreateCommunityPost = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<CommunityPostRes>, ApiError, FormData>({
        mutationFn: createCommunityPostService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: COMMUNITY_POSTS_KEY });
        },
    });
};
