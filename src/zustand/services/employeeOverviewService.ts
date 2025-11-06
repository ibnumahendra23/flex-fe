import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated } from "../types/apiT";
import {
    AgreementOverviewRes,
    ConversionRateOverviewRes,
    TotalProfitOverviewRes,
    TotalQuoteOverviewRes,
    UpcomingAppointmentOverviewRes,
} from "../types/overviewT";

const EMPLOYEE_OVERVIEW_BASE = "/overview/employee";

const buildPeriodParams = (period?: string) => (period ? { period } : undefined);

const getWithPeriod = async <T>(endpoint: string, period?: string): Promise<ApiSuccess<T>> => {
    const { data } = await mainApi.get(`${EMPLOYEE_OVERVIEW_BASE}${endpoint}`, {
        params: buildPeriodParams(period),
    });
    if (!data.success) throw data;
    return data;
};

export const getEmployeeOverviewAgreementService = async (
    period?: string,
): Promise<ApiSuccess<AgreementOverviewRes>> =>
    getWithPeriod<AgreementOverviewRes>("/agreement", period);

export const getEmployeeOverviewProfitService = async (
    period?: string,
): Promise<ApiSuccess<TotalProfitOverviewRes>> =>
    getWithPeriod<TotalProfitOverviewRes>("/total-profit", period);

export const getEmployeeOverviewQuoteService = async (
    period?: string,
): Promise<ApiSuccess<TotalQuoteOverviewRes>> =>
    getWithPeriod<TotalQuoteOverviewRes>("/total-quote", period);

export const getEmployeeOverviewConversionRateService = async (
    period?: string,
): Promise<ApiSuccess<ConversionRateOverviewRes>> =>
    getWithPeriod<ConversionRateOverviewRes>("/conversion-rate", period);

export const getEmployeeOverviewUpcomingAppointmentService = async (): Promise<
    ApiSuccessPaginated<UpcomingAppointmentOverviewRes>
> => {
    const { data } = await mainApi.get(`${EMPLOYEE_OVERVIEW_BASE}/upcoming-appointment`);
    if (!data.success) throw data;
    return data;
};
