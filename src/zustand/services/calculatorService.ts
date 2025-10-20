// appointmentService.ts
import { mainApi } from "@/utils/axios";
import {
    ApiSuccess,
    ApiSuccessPaginated,
    ParamGlobal
} from "../types/apiT";
import { CalculatorRes, CalculatorTab, CalculatorTabResponseMap } from "../types/calculatorT";


// Calculator Services
export const getCalculatorsService = async (params: ParamGlobal): Promise<ApiSuccessPaginated<CalculatorRes>> => {
    const { data } = await mainApi.get(`/calculator`, { params });
    if (!data.success) throw data;
    return data;
}
export const getCalculatorService = async (id: string): Promise<ApiSuccess<CalculatorRes>> => {
    const { data } = await mainApi.get(`/calculator/${id}`);
    if (!data.success) throw data;
    return data;
}

export const createCalculatorService = async (calculator: FormData): Promise<ApiSuccess<CalculatorRes>> => {
    const { data } = await mainApi.post(`/calculator`, calculator);
    if (!data.success) throw data;
    return data;
}

export const updateCalculatorService = async (id: string, calculator: FormData): Promise<ApiSuccess<CalculatorRes>> => {
    const { data } = await mainApi.post(`/calculator/${id}`, calculator);
    if (!data.success) throw data;
    return data;
}

export const deleteCalculatorService = async (ids: string[], force: boolean): Promise<ApiSuccess<CalculatorRes[]>> => {
    if (!ids || ids.length === 0) {
        throw new Error("No calculator IDs provided for deletion");
    }
    const { data } = await mainApi.delete(`/calculator`, {
        params: { force },
        data: { ids }
    });
    if (!data.success) throw data;
    return data;
}

export const getCalculatorTabService = async <TTab extends CalculatorTab>(id: string, tab: TTab, params: ParamGlobal): Promise<ApiSuccessPaginated<CalculatorTabResponseMap[TTab]>> => {
    const { data } = await mainApi.get(`/calculator/${id}/tabs`, {
        params: { tab, ...params }
    });
    if (!data.success) throw data;
    return data;
}
