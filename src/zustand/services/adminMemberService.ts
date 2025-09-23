import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { AdminMemberPeriodReq, AdminMemberRes, AdminMemberStatusReq } from "../types/adminMemberT";

export const getAdminMembersService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<AdminMemberRes>> => {
    const { data } = await mainApi.get("/admin/members", { params });
    if (!data.success) throw data;
    return data;
};

export const updateAdminMemberStatusService = async ({ id, status }: AdminMemberStatusReq): Promise<ApiSuccess<AdminMemberRes>> => {
    const { data } = await mainApi.put(`/admin/members/${id}/status`, { status });
    if (!data.success) throw data;
    return data;
};

export const addAdminMemberPeriodService = async ({ id, month }: AdminMemberPeriodReq): Promise<ApiSuccess<AdminMemberRes>> => {
    const { data } = await mainApi.put(`/admin/members/${id}/add-periode`, { month });
    if (!data.success) throw data;
    return data;
};
