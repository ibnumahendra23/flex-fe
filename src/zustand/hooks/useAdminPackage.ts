import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import {
    AdminPackageFeatureCategoryRes,
    AdminPackageFeatureRes,
    AdminPackageFeatureStatusReq,
    AdminPackageRes,
    AdminPackageUpdateReq,
} from "@/zustand/types/adminPackageT";
import {
    getAdminPackageFeatureCategoriesService,
    getAdminPackageFeaturesService,
    getAdminPackagesService,
    updateAdminPackageFeatureStatusService,
    updateAdminPackagesService,
} from "@/zustand/services/adminPackageService";

const ADMIN_PACKAGES_KEY = ["admin-packages"] as const;
const ADMIN_PACKAGE_FEATURES_KEY = ["admin-package-features"] as const;
const ADMIN_PACKAGE_FEATURE_CATEGORIES_KEY = ["admin-package-feature-categories"] as const;

export const useGetAdminPackages = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminPackageRes>, ApiError>({
        queryKey: [...ADMIN_PACKAGES_KEY, params],
        queryFn: () => getAdminPackagesService(params),
    });

export const useUpdateAdminPackages = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminPackageRes[]>, ApiError, AdminPackageUpdateReq>({
        mutationFn: updateAdminPackagesService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_PACKAGES_KEY });
        },
    });
};

export const useGetAdminPackageFeatures = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminPackageFeatureRes>, ApiError>({
        queryKey: [...ADMIN_PACKAGE_FEATURES_KEY, params],
        queryFn: () => getAdminPackageFeaturesService(params),
    });

export const useUpdateAdminPackageFeatureStatus = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminPackageFeatureRes>, ApiError, AdminPackageFeatureStatusReq>({
        mutationFn: updateAdminPackageFeatureStatusService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_PACKAGE_FEATURES_KEY });
        },
    });
};

export const useGetAdminPackageFeatureCategories = () =>
    useQuery<ApiSuccess<AdminPackageFeatureCategoryRes[]>, ApiError>({
        queryKey: ADMIN_PACKAGE_FEATURE_CATEGORIES_KEY,
        queryFn: () => getAdminPackageFeatureCategoriesService(),
    });
