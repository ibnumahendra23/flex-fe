import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { PartnerReq, PartnerRes } from "@/zustand/types/partnerT";
import {
  createPartnerService,
  deletePartnerService,
  getPartnerService,
  getPartnersService,
  updatePartnerService,
} from "@/zustand/services/partnerService";

const PARTNERS_KEY = ["partners"] as const;

export const useGetPartners = (isAdmin: boolean, params: ParamGlobal) =>
  useQuery<ApiSuccessPaginated<PartnerRes>, ApiError>({
    queryKey: [...PARTNERS_KEY, params],
    queryFn: () => getPartnersService(isAdmin, params),
  });

export const useGetPartner = (id: string) =>
  useQuery<ApiSuccess<PartnerRes>, ApiError>({
    queryKey: [...PARTNERS_KEY, id],
    queryFn: () => getPartnerService(id),
    enabled: !!id,
  });

export const useCreatePartner = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiSuccess<PartnerRes>, ApiError, FormData>({
    mutationFn: createPartnerService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PARTNERS_KEY });
    },
  });
};

export const useUpdatePartner = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiSuccess<PartnerRes>, ApiError, { id: string; payload: FormData }>({
    mutationFn: ({ id, payload }) => updatePartnerService(id, payload),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: PARTNERS_KEY });
      queryClient.invalidateQueries({ queryKey: [...PARTNERS_KEY, variables.id] });
    },
  });
};

export const useDeletePartner = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiSuccess<PartnerRes>, ApiError, { ids: string[]; force: boolean }>({
    mutationFn: ({ ids, force }) => deletePartnerService(ids, force),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PARTNERS_KEY });
    },
  });
};
