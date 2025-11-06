import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated } from "@/zustand/types/apiT";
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
    getEmployeeAdministratorOverviewAgreementService,
    getEmployeeAdministratorOverviewBestSellingService,
    getEmployeeAdministratorOverviewConversionRateService,
    getEmployeeAdministratorOverviewCustomerReviewService,
    getEmployeeAdministratorOverviewProfitService,
    getEmployeeAdministratorOverviewQuoteService,
    getEmployeeAdministratorOverviewReviewsService,
    getEmployeeAdministratorOverviewUpcomingAppointmentService,
} from "../services/employeeAdministratorOverviewService";

const EMPLOYEE_ADMIN_OVERVIEW_KEY = ["employee-administrator-overview"] as const;

type AgreementQuery = UseQueryResult<ApiSuccess<AgreementOverviewRes>, ApiError>;
type TotalProfitQuery = UseQueryResult<ApiSuccess<TotalProfitOverviewRes>, ApiError>;
type TotalQuoteQuery = UseQueryResult<ApiSuccess<TotalQuoteOverviewRes>, ApiError>;
type CustomerReviewQuery = UseQueryResult<ApiSuccess<CustomerReviewOverviewRes>, ApiError>;
type BestSellingServicesQuery = UseQueryResult<ApiSuccess<BestSellingServicesOverviewRes[]>, ApiError>;
type ConversionRateQuery = UseQueryResult<ApiSuccess<ConversionRateOverviewRes>, ApiError>;
type ReviewsQuery = UseQueryResult<ApiSuccess<ReviewsOverviewRes[]>, ApiError>;
type UpcomingAppointmentQuery = UseQueryResult<ApiSuccessPaginated<UpcomingAppointmentOverviewRes>, ApiError>;

type EmployeeAdministratorOverviewQueries = [
    AgreementQuery,
    TotalProfitQuery,
    TotalQuoteQuery,
    CustomerReviewQuery,
    BestSellingServicesQuery,
    ConversionRateQuery,
    ReviewsQuery,
    UpcomingAppointmentQuery,
];

export const useEmployeeAdministratorOverview = (period: string = "month") => {
    const normalizedPeriod = period ?? "month";

    const queries = useQueries({
        queries: [
            {
                queryKey: [...EMPLOYEE_ADMIN_OVERVIEW_KEY, "agreement", normalizedPeriod] as const,
                queryFn: () => getEmployeeAdministratorOverviewAgreementService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_ADMIN_OVERVIEW_KEY, "total-profit", normalizedPeriod] as const,
                queryFn: () => getEmployeeAdministratorOverviewProfitService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_ADMIN_OVERVIEW_KEY, "total-quote", normalizedPeriod] as const,
                queryFn: () => getEmployeeAdministratorOverviewQuoteService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_ADMIN_OVERVIEW_KEY, "customer-review", normalizedPeriod] as const,
                queryFn: () => getEmployeeAdministratorOverviewCustomerReviewService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_ADMIN_OVERVIEW_KEY, "best-selling-services", normalizedPeriod] as const,
                queryFn: () => getEmployeeAdministratorOverviewBestSellingService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_ADMIN_OVERVIEW_KEY, "conversion-rate", normalizedPeriod] as const,
                queryFn: () => getEmployeeAdministratorOverviewConversionRateService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_ADMIN_OVERVIEW_KEY, "reviews", normalizedPeriod] as const,
                queryFn: () => getEmployeeAdministratorOverviewReviewsService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_ADMIN_OVERVIEW_KEY, "upcoming-appointment"] as const,
                queryFn: () => getEmployeeAdministratorOverviewUpcomingAppointmentService(),
            },
        ],
    }) as EmployeeAdministratorOverviewQueries;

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
