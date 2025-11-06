import { useCallback, useMemo } from "react";
import { hasPermission, PermissionDescriptor, PermissionPath, coerceDescriptor } from "@/utils/permissions";
import { PermissionAction } from "@/zustand/types/profileT";
import { useProfilePermissionsStore } from "@/zustand/stores/profileStore";
import { useAuthStore } from "@/zustand/stores/authStore";
import { AccEnum } from "@/zustand/types/authT";

export type PermissionInput = PermissionDescriptor | PermissionPath;

export const PERMISSIONED_ACCOUNTS: AccEnum[] = [
    AccEnum.CompanyUserWithCompany,
    AccEnum.EmployeeAdministrator,
    AccEnum.EmployeeSales,
];

export function usePermission() {
    const permissions = useProfilePermissionsStore((state) => state.permissions);
    const acc = useAuthStore((state) => state.acc);

    const shouldEnforce = useMemo(() => {
        if (!acc) return false;
        return PERMISSIONED_ACCOUNTS.includes(acc as AccEnum);
    }, [acc]);

    const loading = shouldEnforce && !permissions;

    const can = useCallback(
        (descriptor: PermissionInput, action?: PermissionAction) => {
            if (!shouldEnforce) return true;
            if (!permissions) return false;
            const coerced = coerceDescriptor(descriptor, action);
            return hasPermission(permissions, coerced);
        },
        [permissions, shouldEnforce],
    );

    return { can, loading, shouldEnforce };
}

export function useCrudPermission(descriptor: PermissionInput) {
    const { can } = usePermission();
    return {
        create: can(descriptor, "create"),
        read: can(descriptor, "read"),
        update: can(descriptor, "update"),
        delete: can(descriptor, "delete"),
    };
}
