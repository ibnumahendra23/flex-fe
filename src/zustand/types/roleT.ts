import { AccCode } from "./authT";

export type RoleRes = {
    id: string;
    name: RoleType;
    description: string;
    created_at: string;
    updated_at: string;
}

export type RoleType = 'admin' | 'company' | 'employee' | 'owner';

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
    },
    owner: {
        label: 'Owner',
        value: 'owner'
    }
};

export type RolePermissions = {
    has_verified_email: boolean;
    has_payment_method: boolean;
    acc: AccCode
};
