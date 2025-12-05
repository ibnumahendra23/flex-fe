import { mainApi } from "@/utils/axios";
import { ApiSuccess } from "../types/apiT";
import { CustomerPortalAnalyticsRes } from "../types/customerPortalT";

export const getCustomerPortalAnalyticsService = async (
  leadId: string
): Promise<ApiSuccess<CustomerPortalAnalyticsRes>> => {
  const { data } = await mainApi.get(`/portal/lead/${leadId}/analytics`);
  if (!data.success) throw data;
  return data;
};
