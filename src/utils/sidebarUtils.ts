
import { adminMenu, companyMenu, employeeMenu } from "@/config/sidebar-menu";
import { NavItem } from "@/zustand/types/navigationT";
import { RoleRes, RolePermissions } from "@/zustand/types/roleT";

export function resolveMenuByRole(role: RoleRes): NavItem[] {
    switch (role.name) {
        case "admin": return adminMenu;
        case "employee": return employeeMenu;
        case "company":
        default: return companyMenu;
    }
}

// English: Deep filter children using the `allow` predicate if present
export function filterMenuByContext(items: NavItem[], ctx: RoleRes, permission: RolePermissions): NavItem[] {
    return items
        .filter((it) => (typeof it.allow === "function" ? it.allow(permission) : true))
        .map((it) => ({
            ...it,
            children: it.children ? filterMenuByContext(it.children, ctx, permission) : undefined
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