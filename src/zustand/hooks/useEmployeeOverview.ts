import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated } from "@/zustand/types/apiT";
import {
    AgreementOverviewRes,
    TotalProfitOverviewRes,
    TotalQuoteOverviewRes,
    UpcomingAppointmentOverviewRes,
} from "@/zustand/types/overviewT";
import {
    getEmployeeOverviewAgreementService,
    getEmployeeOverviewProfitService,
    getEmployeeOverviewQuoteService,
    getEmployeeOverviewUpcomingAppointmentService,
} from "@/zustand/services/employeeOverviewService";

const EMPLOYEE_OVERVIEW_KEY = ["employee-overview"] as const;

type AgreementQuery = UseQueryResult<ApiSuccess<AgreementOverviewRes>, ApiError>;
type TotalProfitQuery = UseQueryResult<ApiSuccess<TotalProfitOverviewRes>, ApiError>;
type TotalQuoteQuery = UseQueryResult<ApiSuccess<TotalQuoteOverviewRes>, ApiError>;
type UpcomingAppointmentQuery = UseQueryResult<ApiSuccessPaginated<UpcomingAppointmentOverviewRes>, ApiError>;

type EmployeeOverviewQueries = [
    AgreementQuery,
    TotalProfitQuery,
    TotalQuoteQuery,
    UpcomingAppointmentQuery,
];

export const useEmployeeOverview = (period: string = "month") => {
    const normalizedPeriod = period ?? "month";

    const queries = useQueries({
        queries: [
            {
                queryKey: [...EMPLOYEE_OVERVIEW_KEY, "agreement", normalizedPeriod] as const,
                queryFn: () => getEmployeeOverviewAgreementService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_OVERVIEW_KEY, "total-profit", normalizedPeriod] as const,
                queryFn: () => getEmployeeOverviewProfitService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_OVERVIEW_KEY, "total-quote", normalizedPeriod] as const,
                queryFn: () => getEmployeeOverviewQuoteService(normalizedPeriod),
            },
            {
                queryKey: [...EMPLOYEE_OVERVIEW_KEY, "upcoming-appointment"] as const,
                queryFn: () => getEmployeeOverviewUpcomingAppointmentService(),
            },
        ],
    }) as EmployeeOverviewQueries;

    const [
        agreement,
        totalProfit,
        totalQuote,
        upcomingAppointment,
    ] = queries;

    return {
        agreement,
        totalProfit,
        totalQuote,
        upcomingAppointment,
    };
};
