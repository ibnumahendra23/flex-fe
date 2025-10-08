import { mainApi } from "@/utils/axios";
import { ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { FaqRes, FaqCategory } from "../types/faqT";

export const getFaqs = async (params: ParamGlobal): Promise<ApiSuccessPaginated<FaqRes>> => {
    const { data } = await mainApi.get("/staff/faq", { params });
    if (!data.success) throw data;
    return data;
}

export const getFaqDetail = async (id: string): Promise<FaqRes> => {
    const { data } = await mainApi.get(`/staff/faq/${id}`);
    if (!data.success) throw data;
    return data.data;
}

export const getFaqCategories = async (params: ParamGlobal): Promise<ApiSuccessPaginated<FaqCategory>> => {
    const { data } = await mainApi.get("/staff/faq/categories", { params });
    if (!data.success) throw data;
    return data;
}