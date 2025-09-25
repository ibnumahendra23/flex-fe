import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated } from "../types/apiT";
import { AdminOverviewMemberRes, AdminOverviewProfitRes } from "../types/adminOverviewT";

export const getAdminOverviewMemberService = async (): Promise<ApiSuccess<AdminOverviewMemberRes[]>> => {
    const { data } = await mainApi.get("/admin/overview/member");
    if (!data.success) throw data;
    return data;
};

export const getAdminOverviewProfitService = async (filter?: string): Promise<ApiSuccessPaginated<AdminOverviewProfitRes>> => {
    const { data } = await mainApi.get("/admin/overview/profit", {
        params: filter ? { filter } : undefined,
    });
    if (!data.success) throw data;
    return data;
};
