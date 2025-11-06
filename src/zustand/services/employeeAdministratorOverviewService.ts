import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated } from "../types/apiT";
import {
    AgreementOverviewRes,
    BestSellingServicesOverviewRes,
    ConversionRateOverviewRes,
    CustomerReviewOverviewRes,
    ReviewsOverviewRes,
    TotalProfitOverviewRes,
    TotalQuoteOverviewRes,
    UpcomingAppointmentOverviewRes,
} from "../types/overviewT";

const EMPLOYEE_ADMIN_OVERVIEW_BASE = "/overview/employee-administrator";

const buildPeriodParams = (period?: string) => (period ? { period } : undefined);

const getWithPeriod = async <T>(endpoint: string, period?: string): Promise<ApiSuccess<T>> => {
    const { data } = await mainApi.get(`${EMPLOYEE_ADMIN_OVERVIEW_BASE}${endpoint}`, {
        params: buildPeriodParams(period),
    });
    if (!data.success) throw data;
    return data;
};

export const getEmployeeAdministratorOverviewAgreementService = async (
    period?: string,
): Promise<ApiSuccess<AgreementOverviewRes>> =>
    getWithPeriod<AgreementOverviewRes>("/agreement", period);

export const getEmployeeAdministratorOverviewProfitService = async (
    period?: string,
): Promise<ApiSuccess<TotalProfitOverviewRes>> =>
    getWithPeriod<TotalProfitOverviewRes>("/total-profit", period);

export const getEmployeeAdministratorOverviewQuoteService = async (
    period?: string,
): Promise<ApiSuccess<TotalQuoteOverviewRes>> =>
    getWithPeriod<TotalQuoteOverviewRes>("/total-quote", period);

export const getEmployeeAdministratorOverviewCustomerReviewService = async (
    period?: string,
): Promise<ApiSuccess<CustomerReviewOverviewRes>> =>
    getWithPeriod<CustomerReviewOverviewRes>("/customer-review", period);

export const getEmployeeAdministratorOverviewBestSellingService = async (
    period?: string,
): Promise<ApiSuccess<BestSellingServicesOverviewRes[]>> =>
    getWithPeriod<BestSellingServicesOverviewRes[]>("/best-selling-services", period);

export const getEmployeeAdministratorOverviewConversionRateService = async (
    period?: string,
): Promise<ApiSuccess<ConversionRateOverviewRes>> =>
    getWithPeriod<ConversionRateOverviewRes>("/conversion-rate", period);

export const getEmployeeAdministratorOverviewReviewsService = async (
    period?: string,
): Promise<ApiSuccess<ReviewsOverviewRes[]>> =>
    getWithPeriod<ReviewsOverviewRes[]>("/reviews", period);

export const getEmployeeAdministratorOverviewUpcomingAppointmentService = async (): Promise<
    ApiSuccessPaginated<UpcomingAppointmentOverviewRes>
> => {
    const { data } = await mainApi.get(`${EMPLOYEE_ADMIN_OVERVIEW_BASE}/upcoming-appointment`);
    if (!data.success) throw data;
    return data;
};
