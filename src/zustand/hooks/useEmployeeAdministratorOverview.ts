import { ApiError, ApiSuccess } from "@/zustand/types/apiT";
import { EmployeeAdministratorOverviewConversionRateRes, EmployeeAdministratorOverviewProfitRes, EmployeeAdministratorOverviewQuoteRes } from "@/zustand/types/employeeAdministratorOverviewT";
import { useQuery } from "@tanstack/react-query";
import { getEmployeeAdministratorOverviewConversionRateService, getEmployeeAdministratorOverviewProfitService, getEmployeeAdministratorOverviewQuoteService } from "../services/employeeAdministratorOverviewService";

const EMPLOYEE_ADMINISTRATOR_OVERVIEW_QUOTE_KEY = ["employee-administrator-overview-quote"] as const;
const EMPLOYEE_ADMINISTRATOR_OVERVIEW_PROFIT_KEY = ["employee-administrator-overview-profit"] as const;
const EMPLOYEE_ADMINISTRATOR_OVERVIEW_CONVERSION_RATE_KEY = ["employee-administrator-overview-conversion-rate"] as const;

export const useGetEmployeeAdministratorOverviewQuote = () =>
    useQuery<ApiSuccess<EmployeeAdministratorOverviewQuoteRes>, ApiError>({
        queryKey: EMPLOYEE_ADMINISTRATOR_OVERVIEW_QUOTE_KEY,
        queryFn: () => getEmployeeAdministratorOverviewQuoteService(),
    });

export const useGetEmployeeAdministratorOverviewProfit = () =>
    useQuery<ApiSuccess<EmployeeAdministratorOverviewProfitRes>, ApiError>({
        queryKey: EMPLOYEE_ADMINISTRATOR_OVERVIEW_PROFIT_KEY,
        queryFn: () => getEmployeeAdministratorOverviewProfitService(),
    });

export const useGetEmployeeAdministratorOverviewConversionRate = () =>
    useQuery<ApiSuccess<EmployeeAdministratorOverviewConversionRateRes>, ApiError>({
        queryKey: EMPLOYEE_ADMINISTRATOR_OVERVIEW_CONVERSION_RATE_KEY,
        queryFn: () => getEmployeeAdministratorOverviewConversionRateService(),
    });

