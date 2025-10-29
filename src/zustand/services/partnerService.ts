import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { PartnerRes } from "@/zustand/types/partnerT";

export const getPartnersService = async (
  isAdmin: boolean,
  params: ParamGlobal
): Promise<ApiSuccessPaginated<PartnerRes>> => {
  const url = isAdmin ? "/admin/partners" : "/partners";
  const { data } = await mainApi.get(url, { params });
  if (!data.success) throw data;
  return data;
};

export const getPartnerService = async (id: string): Promise<ApiSuccess<PartnerRes>> => {
  const { data } = await mainApi.get(`/admin/partners/${id}`);
  if (!data.success) throw data;
  return data;
};

export const createPartnerService = async (
  payload: FormData
): Promise<ApiSuccess<PartnerRes>> => {
  const { data } = await mainApi.post("/admin/partners", payload);
  if (!data.success) throw data;
  return data;
};

export const updatePartnerService = async (
  id: string,
  payload: FormData
): Promise<ApiSuccess<PartnerRes>> => {
  const { data } = await mainApi.post(`/admin/partners/${id}`, payload);
  if (!data.success) throw data;
  return data;
};

export const deletePartnerService = async (
  ids: string[],
  force: boolean
): Promise<ApiSuccess<PartnerRes>> => {
  const { data } = await mainApi.delete(`/admin/partners`, { data: { ids, force } });
  if (!data.success) throw data;
  return data;
};
