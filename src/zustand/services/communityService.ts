import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { CommunityGroupRes, CommunityPostRes } from "../types/communityT";

export const getCommunityGroupsService = async (params?: ParamGlobal): Promise<ApiSuccessPaginated<CommunityGroupRes>> => {
    const { data } = await mainApi.get("/community/group", { params });
    if (!data.success) throw data;
    return data;
};

export const getCommunityPostsService = async (params?: ParamGlobal): Promise<ApiSuccessPaginated<CommunityPostRes>> => {
    const { data } = await mainApi.get("/community/posts", { params });
    if (!data.success) throw data;
    return data;
};

export const getCommunityPostService = async (id: string): Promise<ApiSuccess<CommunityPostRes>> => {
    const { data } = await mainApi.get(`/community/posts/${id}`);
    if (!data.success) throw data;
    return data;
};

export const createCommunityPostService = async (formData: FormData): Promise<ApiSuccess<CommunityPostRes>> => {
    const { data } = await mainApi.post("/community/posts", formData);
    if (!data.success) throw data;
    return data;
};
