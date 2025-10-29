import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import {
    AdminFaqCategoryReq,
    AdminFaqCategoryRes,
    AdminFaqDeleteReq,
    AdminFaqReq,
    AdminFaqRes,
} from "../types/adminFaqT";

export const getAdminFaqCategoriesService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<AdminFaqCategoryRes>> => {
    const { data } = await mainApi.get("/admin/faq/categories", { params });
    if (!data.success) throw data;
    return data;
};

export const createAdminFaqCategoryService = async (payload: AdminFaqCategoryReq): Promise<ApiSuccess<AdminFaqCategoryRes>> => {
    const { data } = await mainApi.post("/admin/faq/categories", payload);
    if (!data.success) throw data;
    return data;
};

export const updateAdminFaqCategoryService = async (id: string, formData: FormData): Promise<ApiSuccess<AdminFaqCategoryRes>> => {
    const { data } = await mainApi.post(`/admin/faq/categories/${id}`, formData);
    if (!data.success) throw data;
    return data;
};

export const deleteAdminFaqCategoriesService = async ({ ids }: AdminFaqDeleteReq): Promise<ApiSuccess<null>> => {
    const { data } = await mainApi.delete("/admin/faq/categories", {
        data: { ids },
    });
    if (!data.success) throw data;
    return data;
};

export const getAdminFaqsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<AdminFaqRes>> => {
    const { data } = await mainApi.get("/admin/faq", { params });
    if (!data.success) throw data;
    return data;
};

export const createAdminFaqService = async (payload: FormData | AdminFaqReq): Promise<ApiSuccess<AdminFaqRes>> => {
    const { data } = await mainApi.post("/admin/faq", payload);
    if (!data.success) throw data;
    return data;
};

export const updateAdminFaqService = async (id: string, payload: FormData): Promise<ApiSuccess<AdminFaqRes>> => {
    const { data } = await mainApi.post(`/admin/faq/${id}`, payload);
    if (!data.success) throw data;
    return data;
};

export const deleteAdminFaqService = async (ids: string[], force: boolean): Promise<ApiSuccess<null>> => {
    const { data } = await mainApi.delete("/admin/faq", {
        params: { force },
        data: { ids },
    });
    if (!data.success) throw data;
    return data;
};
