import { useQuery } from "@tanstack/react-query";
import { ApiError, ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";
import { AdminSubscriptionRes, SubscriptionRes } from "@/zustand/types/subscriptionT";
import {
    getAdminSubscriptionsService,
    getSubscriptionService,
    getSubscriptionsService,
} from "@/zustand/services/subscriptionService";

const SUBSCRIPTIONS_KEY = ["subscriptions"] as const;
const ADMIN_SUBSCRIPTIONS_KEY = ["admin-subscriptions"] as const;

export const useGetSubscriptions = (params?: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<SubscriptionRes>, ApiError>({
        queryKey: [...SUBSCRIPTIONS_KEY, params],
        queryFn: () => getSubscriptionsService(params),
    });

export const useGetSubscription = (id: string) =>
    useQuery<ApiSuccess<SubscriptionRes>, ApiError>({
        queryKey: [...SUBSCRIPTIONS_KEY, id],
        queryFn: () => getSubscriptionService(id),
        enabled: Boolean(id),
    });

export const useGetAdminSubscriptions = (params?: ParamGlobal) =>
    useQuery<ApiSuccessPaginated<AdminSubscriptionRes>, ApiError>({
        queryKey: [...ADMIN_SUBSCRIPTIONS_KEY, params],
        queryFn: () => getAdminSubscriptionsService(params),
    });
