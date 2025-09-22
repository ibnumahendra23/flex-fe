import { mainApi } from "@/utils/axios";
import { ApiSuccess } from "../types/apiT";
import { ReputationRes } from "../types/reputationT";

export const getReputationService = async (): Promise<ApiSuccess<ReputationRes>> => {
  const { data } = await mainApi.get('/setting/reputation');
  if (!data.success) throw data;
  return data;
};

export const updateReputationService = async (formData: FormData): Promise<ApiSuccess<ReputationRes>> => {
  const { data } = await mainApi.post('/setting/reputation', formData);
  if (!data.success) throw data;
  return data;
};
