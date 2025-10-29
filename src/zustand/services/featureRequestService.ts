import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import {
    FeatureRequestCommentReq,
    FeatureRequestCommentRes,
    FeatureRequestReactionReq,
    FeatureRequestReq,
    FeatureRequestRes,
} from "../types/featureRequestT";

export const getFeatureRequestsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<FeatureRequestRes>> => {
    const { data } = await mainApi.get("/staff/request-feature", { params });
    if (!data.success) throw data;
    return data;
};

export const getFeatureRequestService = async (id: string): Promise<ApiSuccess<FeatureRequestRes>> => {
    const { data } = await mainApi.get(`/staff/request-feature/${id}`);
    if (!data.success) throw data;
    return data;
};

export const createFeatureRequestService = async (payload: FeatureRequestReq): Promise<ApiSuccess<FeatureRequestRes>> => {
    const { data } = await mainApi.post("/staff/request-feature", payload);
    if (!data.success) throw data;
    return data;
};

export const updateFeatureRequestService = async (id: string, payload: Partial<FeatureRequestReq> & { status?: string }): Promise<ApiSuccess<FeatureRequestRes>> => {
    const { data } = await mainApi.post(`/staff/request-feature/${id}`, payload);
    if (!data.success) throw data;
    return data;
};

export const reactFeatureRequestService = async (id: string, payload: FeatureRequestReactionReq): Promise<ApiSuccess<FeatureRequestRes>> => {
    const { data } = await mainApi.post(`/staff/request-feature/${id}`, payload);
    if (!data.success) throw data;
    return data;
};

export const deleteFeatureRequestService = async (id: string): Promise<ApiSuccess<null>> => {
    const { data } = await mainApi.delete("/staff/request-feature", {
        data: { id },
    });
    if (!data.success) throw data;
    return data;
};

export const getFeatureRequestCommentsService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<FeatureRequestCommentRes>> => {
    const { data } = await mainApi.get(`/staff/request-feature/${id}/comments`, { params });
    if (!data.success) throw data;
    return data;
};

export const createFeatureRequestCommentService = async (id: string, payload: FeatureRequestCommentReq): Promise<ApiSuccess<FeatureRequestCommentRes>> => {
    const { data } = await mainApi.post(`/staff/request-feature/${id}/comments`, payload);
    if (!data.success) throw data;
    return data;
};
