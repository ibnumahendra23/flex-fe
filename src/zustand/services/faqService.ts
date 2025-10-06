import { mainApi } from "@/utils/axios";
import { ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { FaqRes } from "../types/faqT";

export const getFaqs = async (params: ParamGlobal): Promise<ApiSuccessPaginated<FaqRes>> => {
    const { data } = await mainApi.get("/faq", { params });
    if (!data.success) throw data;
    return data;
}