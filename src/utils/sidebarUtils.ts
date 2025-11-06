
import { adminMenu, companyMenu, employeeAdministratorMenu, employeeSalesMenu } from "@/config/sidebar-menu";
import { AccCode, AccEnum } from "@/zustand/types/authT";
import { NavItem } from "@/zustand/types/navigationT";
import { RolePermissions } from "@/zustand/types/roleT";
import { PermissionConfig } from "@/utils/permissions";

export function resolveMenuByRole(acc: AccCode): NavItem[] {
    switch (acc) {
        case AccEnum.Admin: return adminMenu;
        case AccEnum.EmployeeAdministrator: return employeeAdministratorMenu;
        case AccEnum.EmployeeSales: return employeeSalesMenu;
        case AccEnum.CompanyUserWithCompany: return companyMenu;
        case AccEnum.CompanyUserWithoutCompany:
        default: return [];
    }
}

// English: Deep filter children using the `allow` predicate if present
export function filterMenuByContext(
    items: NavItem[],
    acc: AccCode,
    permission: RolePermissions,
    canAccess: (config?: PermissionConfig) => boolean
): NavItem[] {
    return items
        .filter((it) => (typeof it.allow === "function" ? it.allow(permission) : true))
        .filter((it) => canAccess(it.permission))
        .map((it) => ({
            ...it,
            children: it.children ? filterMenuByContext(it.children, acc, permission, canAccess) : undefined
        }))
        // English: after filtering children, if it becomes a section '#' with no children, remove it
        .filter((it) => !(it.href === "#" && (!it.children || it.children.length === 0)));
}

// English: Compute active state (exact or any child startsWith)
export function isItemActive(currentPath: string, item: NavItem): boolean {
    if (item.href !== "#" && currentPath === item.href) return true;
    if (item.children?.length) {
        // consider active if currentPath starts with any child href
        return item.children.some((c) =>
            currentPath === c.href || (c.href !== "#" && currentPath.startsWith(c.href))
        );
    }
    return false;
}
