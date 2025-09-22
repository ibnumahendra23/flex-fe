import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess } from "@/zustand/types/apiT";
import { ReputationRes } from "@/zustand/types/reputationT";
import { getReputationService, updateReputationService } from "@/zustand/services/reputationService";

const REPUTATION_KEY = ['settings', 'reputation'] as const;

export const useGetReputation = () =>
  useQuery<ApiSuccess<ReputationRes>, ApiError>({
    queryKey: REPUTATION_KEY,
    queryFn: getReputationService,
  });

export const useUpdateReputation = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiSuccess<ReputationRes>, ApiError, FormData>({
    mutationFn: updateReputationService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPUTATION_KEY });
    },
  });
};
