export type RoleRes = {
    id: string;
    name: RoleType;
    description: string;
    created_at: string;
    updated_at: string;
}

export type RoleType = 'admin' | 'company' | 'employee';

export const mapRoleType: Record<RoleType, { label: string; value: RoleType }> = {
    admin: {
        label: 'Admin',
        value: 'admin'
    },
    company: {
        label: 'Company',
        value: 'company'
    },
    employee: {
        label: 'Employee',
        value: 'employee'
    }
};

export type RolePermissions = {
    canAccessAdmin?: boolean;
    canManageUsers?: boolean;
    canViewFinance?: boolean;
};

export type RoleContext = {
    role: RoleRes;
    permission?: RolePermissions;
};