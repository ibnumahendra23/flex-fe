import { useQuery } from "@tanstack/react-query";
import { ApiError, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { FaqRes, FaqCategory } from "../types/faqT";
import { getFaqs, getFaqCategories, getFaqDetail } from "../services/faqService";

const FAQ_KEY = ["faq"] as const;

export const useGetFaqs = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<FaqRes>, ApiError>({
        queryKey: [...FAQ_KEY, params],
        queryFn: () => getFaqs(params),
    });

export const useGetFaqDetail = (id: string) =>
    useQuery<FaqRes, ApiError>({
        queryKey: [...FAQ_KEY, id],
        queryFn: () => getFaqDetail(id),
        enabled: !!id,
    });

export const useGetFaqCategories = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<FaqCategory>, ApiError>({
        queryKey: [...FAQ_KEY, "categories", params],
        queryFn: () => getFaqCategories(params),
    });