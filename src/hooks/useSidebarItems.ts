import { filterMenuByContext, resolveMenuByRole } from "@/utils/sidebarUtils";
import { useProfileStore } from "@/zustand/stores/profileStore";
import { useCallback, useMemo } from "react";
import { usePermission } from "@/hooks/usePermission";
import { PermissionConfig } from "@/utils/permissions";

export const useSidebarItems = () => {
    const { profile } = useProfileStore();
    const acc = profile?.acc;
    const { can, loading } = usePermission();

    const permissionChecker = useCallback(
        (config?: PermissionConfig) => {
            if (!config) return true;
            if (loading) return true;
            return can(config);
        },
        [can, loading]
    );

    return useMemo(() => {
        if (!acc) return [];

        const permission = {
            has_verified_email: profile?.has_verified_email || false,
            has_payment_method: profile?.has_payment_method || false,
            acc
        };

        const base = resolveMenuByRole(acc);
        return filterMenuByContext(base, acc, permission, permissionChecker);
    }, [profile, acc, permissionChecker]);
};
