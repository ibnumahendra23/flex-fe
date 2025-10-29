import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import {
    AdminPackageFeatureCategoryRes,
    AdminPackageFeatureRes,
    AdminPackageFeatureStatusReq,
    AdminPackageRes,
    AdminPackageUpdateReq,
} from "../types/adminPackageT";

export const getAdminPackagesService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<AdminPackageRes>> => {
    const { data } = await mainApi.get("/admin/package", { params });
    if (!data.success) throw data;
    return data;
};

export const updateAdminPackagesService = async (payload: AdminPackageUpdateReq): Promise<ApiSuccess<AdminPackageRes[]>> => {
    const { data } = await mainApi.patch("/admin/package", payload);
    if (!data.success) throw data;
    return data;
};

export const getAdminPackageFeaturesService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<AdminPackageFeatureRes>> => {
    const { data } = await mainApi.get("/admin/package/features", { params });
    if (!data.success) throw data;
    return data;
};

export const updateAdminPackageFeatureStatusService = async (payload: AdminPackageFeatureStatusReq): Promise<ApiSuccess<AdminPackageFeatureRes>> => {
    const { data } = await mainApi.post("/admin/package/features/status", payload);
    if (!data.success) throw data;
    return data;
};

export const getAdminPackageFeatureCategoriesService = async (): Promise<ApiSuccess<AdminPackageFeatureCategoryRes[]>> => {
    const { data } = await mainApi.get("/admin/package/features/category");
    if (!data.success) throw data;
    return data;
};
