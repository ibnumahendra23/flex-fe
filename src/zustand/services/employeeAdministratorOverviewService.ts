import { mainApi } from "@/utils/axios";
import { ApiSuccess } from "../types/apiT";
import { EmployeeAdministratorOverviewConversionRateRes, EmployeeAdministratorOverviewProfitRes, EmployeeAdministratorOverviewQuoteRes } from "../types/employeeAdministratorOverviewT";

export const getEmployeeAdministratorOverviewQuoteService = async (): Promise<ApiSuccess<EmployeeAdministratorOverviewQuoteRes>> => {
    const { data } = await mainApi.get("/overview/employee-administrator/total-quote");
    if (!data.success) throw data;
    return data;
};

export const getEmployeeAdministratorOverviewProfitService = async (): Promise<ApiSuccess<EmployeeAdministratorOverviewProfitRes>> => {
    const { data } = await mainApi.get("/overview/employee-administrator/total-profit");
    if (!data.success) throw data;
    return data;
};

export const getEmployeeAdministratorOverviewConversionRateService = async (): Promise<ApiSuccess<EmployeeAdministratorOverviewConversionRateRes>> => {
    const { data } = await mainApi.get("/overview/employee-administrator/conversion-rate");
    if (!data.success) throw data;
    return data;
};


