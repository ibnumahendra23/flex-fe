import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { AdminSubscriptionRes, SubscriptionRes } from "../types/subscriptionT";

export const getSubscriptionsService = async (params?: ParamGlobal): Promise<ApiSuccessPaginated<SubscriptionRes>> => {
    const { data } = await mainApi.get("/subscription", { params });
    if (!data.success) throw data;
    return data;
};

export const getSubscriptionService = async (id: string): Promise<ApiSuccess<SubscriptionRes>> => {
    const { data } = await mainApi.get(`/subscription/${id}`);
    if (!data.success) throw data;
    return data;
};

export const getAdminSubscriptionsService = async (params?: ParamGlobal): Promise<ApiSuccessPaginated<AdminSubscriptionRes>> => {
    const { data } = await mainApi.get("/admin/subscription", { params });
    if (!data.success) throw data;
    return data;
};
