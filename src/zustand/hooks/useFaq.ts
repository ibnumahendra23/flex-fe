import { useQuery } from "@tanstack/react-query";
import { ApiError, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { FaqRes } from "../types/faqT";
import { getFaqs } from "../services/faqService";

const FAQ_KEY = ["faq"] as const;

export const useGetFaqs = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<FaqRes>, ApiError>({
        queryKey: [...FAQ_KEY, params],
        queryFn: () => getFaqs(params),
    });
