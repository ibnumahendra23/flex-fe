import { AddressReq, AddressRes } from "./addressT";
import { EmployeeRes, EmployeeRole, EmployeeStatus, EmployeeWorkdaysRes } from "./employeeT";
import { RoleType } from "./roleT";

export type CompanyReq = {
    name: string;
    description: string;
    vat_number: string;
    kvk_number: string;
    website: string;
    email: string;
    phone: string;
    logo_url?: string;
    logo_public_id?: string;
    address: AddressReq;
    image: File | string; // Allow both File and string for image
};

export type CompanyRes = {
    id: string;
    name: string;
    description: string;
    vat_number: string;
    kvk_number: string;
    website: string;
    email: string;
    phone: string;
    latest_address: AddressRes;
    logo_url?: string;
    logo_public_id?: string;
    image?: File | string;
    address: AddressRes;
    created_at: string;
    updated_at: string;
}


export type CompanyRoleReq = {
    name: string;
    description: string;
    permissions?: string[];
};

export type CompanyRoleRes = {
    id: string;
    company_id: string;
    name: RoleType;
    description: string;
    created_at: string;
    updated_at: string;
};

export type CompanyRolePermissionReq = {
    role_id: string;
    permission_id: string;
}

export type CompanyRolePermissionRes = {
    id: string;
    company_id: string;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;
    permissions: CompanyRolePermissionItem[];
}

export type CompanyRolePermissionItem = {
    id: string;
    company_user_role_id: string;
    permission_id: string;
    created_at: string;
    updated_at: string;
    permission: EmployeePermission;
}

export type EmployeePermission = {
    id: string;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;
}

export type CompanyEmployeeReq = {
    name?: string;
    email?: string;
    phone?: string;
    company_user_role_id?: string;
    work_days?: string[];
    start_time?: string;
    end_time?: string;
    status?: EmployeeStatus;
};

export type CompanyEmployeeRes = {
    id: string;
    joined_at: string;
    is_owner: boolean;
    is_main: boolean;
    status: EmployeeStatus;
    user: EmployeeRes;
    company: CompanyRes;
    workdays: EmployeeWorkdaysRes;
    role: EmployeeRole;
    created_at: string;
    updated_at: string;
}

export type CompanyPermissionType = "read" | "create" | "update" | "delete";
export type CompanyModuleType = string;

export const PERMISSION_ACTIONS: CompanyPermissionType[] = ["read", "create", "update", "delete"];

export type CompanyRolePermissionsRes = CompanyRolePermissionRes[];

export type CompanyRoleUi = CompanyRoleRes & {
    permissions: Record<CompanyModuleType, CompanyPermissionType[]>;
};
