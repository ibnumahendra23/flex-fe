import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCalculatorService,
  deleteCalculatorService,
  getCalculatorService,
  getCalculatorsService,
  updateCalculatorService,
  getCalculatorTabService,
} from "@/zustand/services/calculatorService";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { CalculatorRes, CalculatorTab, CalculatorTabRes, CalculatorTabResponseMap } from "@/zustand/types/calculatorT";

const CALCULATORS_KEY = ["calculators"] as const;

export const useGetCalculators = (params: ParamGlobal) =>
  useQuery<ApiSuccessPaginated<CalculatorRes>, ApiError>({
    queryKey: [...CALCULATORS_KEY, params],
    queryFn: () => getCalculatorsService(params),
  });

export const useGetCalculator = (id: string) =>
  useQuery<ApiSuccess<CalculatorRes>, ApiError>({
    queryKey: [...CALCULATORS_KEY, id],
    queryFn: () => getCalculatorService(id),
    enabled: !!id,
  });

export const useCreateCalculator = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiSuccess<CalculatorRes>, ApiError, FormData>({
    mutationFn: createCalculatorService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CALCULATORS_KEY });
    },
  });
};

export const useUpdateCalculator = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiSuccess<CalculatorRes>, ApiError, { id: string; formData: FormData }>({
    mutationFn: ({ id, formData }) => updateCalculatorService(id, formData),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: CALCULATORS_KEY });
      queryClient.invalidateQueries({ queryKey: [...CALCULATORS_KEY, variables.id] });
    },
  });
};

export const useDeleteCalculator = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiSuccess<CalculatorRes[]>, ApiError, { ids: string[]; force: boolean }>({
    mutationFn: ({ ids, force }) => deleteCalculatorService(ids, force),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CALCULATORS_KEY });
    },
  });
};

export const useGetCalculatorTab = <TTab extends CalculatorTab>(
  id: string | undefined,
  tab: TTab,
  params: ParamGlobal,
  options?: { enabled?: boolean }
) =>
  useQuery<ApiSuccessPaginated<CalculatorTabResponseMap[TTab]>, ApiError>({
    queryKey: [...CALCULATORS_KEY, id, tab, params],
    queryFn: () => getCalculatorTabService(id as string, tab, params),
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
