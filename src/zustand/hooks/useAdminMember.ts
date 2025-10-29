import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { AdminMemberRes } from "@/zustand/types/adminMemberT";
import {
    addAdminMemberPeriodService,
    getAdminMembersService,
    updateAdminMemberStatusService,
} from "@/zustand/services/adminMemberService";

const ADMIN_MEMBERS_KEY = ["admin-members"] as const;

export const useGetAdminMembers = (params: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminMemberRes>, ApiError>({
        queryKey: [...ADMIN_MEMBERS_KEY, params],
        queryFn: () => getAdminMembersService(params),
    });

export const useUpdateAdminMemberStatus = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminMemberRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: updateAdminMemberStatusService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_MEMBERS_KEY });
        },
    });
};

export const useAddAdminMemberPeriod = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<AdminMemberRes>, ApiError, { id: string; formData: FormData }>({
        mutationFn: addAdminMemberPeriodService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ADMIN_MEMBERS_KEY });
        },
    });
};
