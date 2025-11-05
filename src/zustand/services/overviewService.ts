import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated } from "@/zustand/types/apiT";
import {
  AgreementOverviewRes,
  BestSellingServicesOverviewRes,
  ConversionRateOverviewRes,
  CustomerReviewOverviewRes,
  ReviewsOverviewRes,
  TotalProfitOverviewRes,
  TotalQuoteOverviewRes,
  UpcomingAppointmentOverviewRes,
} from "@/zustand/types/overviewT";

const buildPeriodParams = (period?: string) =>
  period ? { period } : undefined;

export const getAgreementOverviewService = async (period?: string): Promise<
  ApiSuccess<AgreementOverviewRes>
> => {
  const { data } = await mainApi.get("/overview/agreement", {
    params: buildPeriodParams(period),
  });
  if (!data.success) throw data;
  return data;
};

export const getTotalProfitOverviewService = async (period?: string): Promise<
  ApiSuccess<TotalProfitOverviewRes>
> => {
  const { data } = await mainApi.get("/overview/total-profit", {
    params: buildPeriodParams(period),
  });
  if (!data.success) throw data;
  return data;
};

export const getTotalQuoteOverviewService = async (period?: string): Promise<
  ApiSuccess<TotalQuoteOverviewRes>
> => {
  const { data } = await mainApi.get("/overview/total-quote", {
    params: buildPeriodParams(period),
  });
  if (!data.success) throw data;
  return data;
};

export const getCustomerReviewOverviewService = async (period?: string): Promise<
  ApiSuccess<CustomerReviewOverviewRes>
> => {
  const { data } = await mainApi.get("/overview/customer-review", {
    params: buildPeriodParams(period),
  });
  if (!data.success) throw data;
  return data;
};

export const getBestSellingServicesOverviewService = async (period?: string): Promise<
  ApiSuccess<BestSellingServicesOverviewRes[]>
> => {
  const { data } = await mainApi.get("/overview/best-selling-services", {
    params: buildPeriodParams(period),
  });
  if (!data.success) throw data;
  return data;
};

export const getConversionRateOverviewService = async (period?: string): Promise<
  ApiSuccess<ConversionRateOverviewRes>
> => {
  const { data } = await mainApi.get("/overview/conversion-rate", {
    params: buildPeriodParams(period),
  });
  if (!data.success) throw data;
  return data;
};

export const getReviewsOverviewService = async (period?: string): Promise<
  ApiSuccess<ReviewsOverviewRes[]>
> => {
  const { data } = await mainApi.get("/overview/reviews", {
    params: buildPeriodParams(period),
  });
  if (!data.success) throw data;
  return data;
};

export const getUpcomingAppointmentOverviewService = async (): Promise<
  ApiSuccessPaginated<UpcomingAppointmentOverviewRes>
> => {
  const { data } = await mainApi.get("/overview/upcoming-appointment");
  if (!data.success) throw data;
  return data;
};

export const OverviewService = {
  getAgreementOverview: getAgreementOverviewService,
  getTotalProfitOverview: getTotalProfitOverviewService,
  getTotalQuoteOverview: getTotalQuoteOverviewService,
  getCustomerReviewOverview: getCustomerReviewOverviewService,
  getBestSellingServicesOverview: getBestSellingServicesOverviewService,
  getConversionRateOverview: getConversionRateOverviewService,
  getReviewsOverview: getReviewsOverviewService,
  getUpcomingAppointmentOverview: getUpcomingAppointmentOverviewService,
};

export type OverviewServiceType = typeof OverviewService;
