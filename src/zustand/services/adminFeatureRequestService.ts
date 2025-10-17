import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import {
    AdminFeatureRequestCommentRes,
    AdminFeatureRequestDeleteReq,
    AdminFeatureRequestRes,
    AdminFeatureRequestUpdateReq,
} from "../types/adminFeatureRequestT";

export const getAdminFeatureRequestsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<AdminFeatureRequestRes>> => {
    const { data } = await mainApi.get("/admin/request-feature", { params });
    if (!data.success) throw data;
    return data;
};

export const getAdminFeatureRequestService = async (id: string): Promise<ApiSuccess<AdminFeatureRequestRes>> => {
    const { data } = await mainApi.get(`/admin/request-feature/${id}`);
    if (!data.success) throw data;
    return data;
};

export const updateAdminFeatureRequestService = async (id: string, payload: FormData | AdminFeatureRequestUpdateReq): Promise<ApiSuccess<AdminFeatureRequestRes>> => {
    const { data } = await mainApi.patch(`/admin/request-feature/${id}`, payload);
    if (!data.success) throw data;
    return data;
};

export const deleteAdminFeatureRequestsService = async (ids: string[], force: boolean): Promise<ApiSuccess<null>> => {
    const { data } = await mainApi.delete("/admin/request-feature", {
        params: { force },
        data: { ids },
    });
    if (!data.success) throw data;
    return data;
};

export const getAdminFeatureRequestCommentsService = async (id: string, params: ParamGlobal): Promise<ApiSuccessPaginated<AdminFeatureRequestCommentRes>> => {
    const { data } = await mainApi.get(`/admin/request-feature/${id}/comments`, { params });
    if (!data.success) throw data;
    return data;
};
