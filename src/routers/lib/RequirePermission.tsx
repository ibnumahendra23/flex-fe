import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { PermissionAction } from "@/zustand/types/profileT";
import { PermissionInput, usePermission } from "@/hooks/usePermission";

type RequirePermissionProps = {
    permission: PermissionInput;
    action?: PermissionAction;
    children: ReactNode;
    fallback?: ReactNode;
};

export function RequirePermission({ permission, action, children, fallback }: RequirePermissionProps) {
    const { can, loading, shouldEnforce } = usePermission();
    const location = useLocation();

    if (loading) {
        return fallback ?? <div>Loading Permissions</div>;
    }

    if (shouldEnforce && !can(permission, action)) {
        return <Navigate to="/404" replace state={{ from: location }} />;
    }

    return <>{children}</>;
}
