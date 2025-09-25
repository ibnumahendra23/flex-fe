import { useQuery } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated } from "@/zustand/types/apiT";
import { AdminOverviewMemberRes, AdminOverviewProfitRes } from "@/zustand/types/adminOverviewT";
import {
    getAdminOverviewMemberService,
    getAdminOverviewProfitService,
} from "@/zustand/services/adminOverviewService";

const ADMIN_OVERVIEW_MEMBER_KEY = ["admin-overview-member"] as const;
const ADMIN_OVERVIEW_PROFIT_KEY = ["admin-overview-profit"] as const;

export const useGetAdminOverviewMember = () =>
    useQuery<ApiSuccess<AdminOverviewMemberRes[]>, ApiError>({
        queryKey: ADMIN_OVERVIEW_MEMBER_KEY,
        queryFn: () => getAdminOverviewMemberService(),
    });

export const useGetAdminOverviewProfit = (filter?: string) =>
    useQuery<ApiSuccessPaginated<AdminOverviewProfitRes>, ApiError>({
        queryKey: [...ADMIN_OVERVIEW_PROFIT_KEY, filter],
        queryFn: () => getAdminOverviewProfitService(filter),
    });
