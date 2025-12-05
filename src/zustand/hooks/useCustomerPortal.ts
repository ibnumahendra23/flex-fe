import { useQuery } from "@tanstack/react-query";
import { ApiError, ApiSuccess } from "../types/apiT";
import { CustomerPortalAnalyticsRes } from "../types/customerPortalT";
import { getCustomerPortalAnalyticsService } from "../services/customerPortalService";

export const useCustomerPortalAnalytics = (leadId: string) => {
  return useQuery<ApiSuccess<CustomerPortalAnalyticsRes>, ApiError>({
    queryKey: ["portal", "lead", leadId, "analytics"],
    queryFn: () => getCustomerPortalAnalyticsService(leadId),
    enabled: !!leadId,
  });
};
