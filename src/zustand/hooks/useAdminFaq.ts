import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    AdminFaqCategoryReq,
    AdminFaqCategoryRes,
    AdminFaqDeleteReq,
    AdminFaqReq,
    AdminFaqRes,
} from "@/zustand/types/adminFaqT";
import {
    createAdminFaqCategoryService,
    createAdminFaqService,
    deleteAdminFaqCategoriesService,
    deleteAdminFaqService,
    getAdminFaqCategoriesService,
    getAdminFaqsService,
    updateAdminFaqCategoryService,
    updateAdminFaqService,
} from "@/zustand/services/adminFaqService";

const ADMIN_FAQ_CATEGORIES_KEY = ["admin-faq-categories"] as const;
const ADMIN_FAQ_KEY = ["admin-faq"] as const;

export const useGetAdminFaqCategories = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminFaqCategoryRes>, ApiError>({
        queryKey: [...ADMIN_FAQ_CATEGORIES_KEY, params],
        queryFn: () => getAdminFaqCategoriesService(params),
    });

export const useCreateAdminFaqCategory = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminFaqCategoryRes>, ApiError, AdminFaqCategoryReq>({
        mutationFn: createAdminFaqCategoryService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_FAQ_CATEGORIES_KEY });
        },
    });
};

export const useUpdateAdminFaqCategory = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminFaqCategoryRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: ({ id, formData }) => updateAdminFaqCategoryService(id, formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_FAQ_CATEGORIES_KEY });
        },
    });
};

export const useDeleteAdminFaqCategories = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<null>, ApiError, AdminFaqDeleteReq>({
        mutationFn: deleteAdminFaqCategoriesService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_FAQ_CATEGORIES_KEY });
        },
    });
};

export const useGetAdminFaqs = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminFaqRes>, ApiError>({
        queryKey: [...ADMIN_FAQ_KEY, params],
        queryFn: () => getAdminFaqsService(params),
    });

export const useCreateAdminFaq = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminFaqRes>, ApiError, FormData | AdminFaqReq>({
        mutationFn: createAdminFaqService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_FAQ_KEY });
        },
    });
};

export const useUpdateAdminFaq = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminFaqRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: ({ id, formData }) => updateAdminFaqService(id, formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_FAQ_KEY });
        },
    });
};

export const useDeleteAdminFaq = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<null>, ApiError, { ids: string[]; force: boolean }>({
        mutationFn: ({ ids, force }) => deleteAdminFaqService(ids, force),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_FAQ_KEY });
        },
    });
};
