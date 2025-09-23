import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { ApiError, ApiSuccess } from "@/zustand/types/apiT";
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
import {
  getAgreementOverviewService,
  getBestSellingServicesOverviewService,
  getConversionRateOverviewService,
  getCustomerReviewOverviewService,
  getReviewsOverviewService,
  getTotalProfitOverviewService,
  getTotalQuoteOverviewService,
  getUpcomingAppointmentOverviewService,
} from "@/zustand/services/overviewService";

const OVERVIEW_KEY = ["overview"] as const;

type AgreementQuery = UseQueryResult<ApiSuccess<AgreementOverviewRes>, ApiError>;
type TotalProfitQuery = UseQueryResult<ApiSuccess<TotalProfitOverviewRes>, ApiError>;
type TotalQuoteQuery = UseQueryResult<ApiSuccess<TotalQuoteOverviewRes>, ApiError>;
type CustomerReviewQuery = UseQueryResult<ApiSuccess<CustomerReviewOverviewRes>, ApiError>;
type BestSellingServicesQuery = UseQueryResult<
  ApiSuccess<BestSellingServicesOverviewRes[]>,
  ApiError
>;
type ConversionRateQuery = UseQueryResult<ApiSuccess<ConversionRateOverviewRes>, ApiError>;
type ReviewsQuery = UseQueryResult<ApiSuccess<ReviewsOverviewRes[]>, ApiError>;
type UpcomingAppointmentQuery = UseQueryResult<
  ApiSuccess<UpcomingAppointmentOverviewRes>,
  ApiError
>;

type OverviewQueriesTuple = [
  AgreementQuery,
  TotalProfitQuery,
  TotalQuoteQuery,
  CustomerReviewQuery,
  BestSellingServicesQuery,
  ConversionRateQuery,
  ReviewsQuery,
  UpcomingAppointmentQuery,
];

export const useOverview = () => {
  const queries = useQueries({
    queries: [
      {
        queryKey: [...OVERVIEW_KEY, "agreement"] as const,
        queryFn: getAgreementOverviewService,
      },
      {
        queryKey: [...OVERVIEW_KEY, "totalProfit"] as const,
        queryFn: getTotalProfitOverviewService,
      },
      {
        queryKey: [...OVERVIEW_KEY, "totalQuote"] as const,
        queryFn: getTotalQuoteOverviewService,
      },
      {
        queryKey: [...OVERVIEW_KEY, "customerReview"] as const,
        queryFn: getCustomerReviewOverviewService,
      },
      {
        queryKey: [...OVERVIEW_KEY, "bestSellingServices"] as const,
        queryFn: getBestSellingServicesOverviewService,
      },
      {
        queryKey: [...OVERVIEW_KEY, "conversionRate"] as const,
        queryFn: getConversionRateOverviewService,
      },
      {
        queryKey: [...OVERVIEW_KEY, "reviews"] as const,
        queryFn: getReviewsOverviewService,
      },
      {
        queryKey: [...OVERVIEW_KEY, "upcomingAppointment"] as const,
        queryFn: getUpcomingAppointmentOverviewService,
      },
    ],
  }) as OverviewQueriesTuple;

  const [
    agreement,
    totalProfit,
    totalQuote,
    customerReview,
    bestSellingServices,
    conversionRate,
    reviews,
    upcomingAppointment,
  ] = queries;

  return {
    agreement,
    totalProfit,
    totalQuote,
    customerReview,
    bestSellingServices,
    conversionRate,
    reviews,
    upcomingAppointment,
  };
};
