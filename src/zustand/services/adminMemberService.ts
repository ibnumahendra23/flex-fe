import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { AdminMemberRes } from "../types/adminMemberT";

export const getAdminMembersService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<AdminMemberRes>> => {
    const { data } = await mainApi.get("/admin/members", { params });
    if (!data.success) throw data;
    return data;
};

export const updateAdminMemberStatusService = async ({ id, formData }: { id: string; formData: FormData }): Promise<ApiSuccess<AdminMemberRes>> => {
    const { data } = await mainApi.post(`/admin/members/${id}/status`, formData);
    if (!data.success) throw data;
    return data;
};

export const addAdminMemberPeriodService = async ({ id, formData }: { id: string; formData: FormData }): Promise<ApiSuccess<AdminMemberRes>> => {
    const { data } = await mainApi.post(`/admin/members/${id}/add-periode`, formData);
    if (!data.success) throw data;
    return data;
};
