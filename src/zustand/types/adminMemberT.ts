import { EmployeeRes } from "./employeeT";

export type AdminMemberStatus = "active" | "inactive" | "suspended" | string;

export type AdminMemberSubscriptionRes = {
    plan_name?: string | null;
    status?: string | null;
    period_start?: string | null;
    period_end?: string | null;
    next_billing_at?: string | null;
};

export type AdminMemberRes = {
    id: string;
    name: string;
    email: string;
    company_name?: string | null;
    phone?: string | null;
    avatar?: string | null;
    status: AdminMemberStatus;
    users: EmployeeRes[];
    created_at: string;
    updated_at: string;
    subscription?: AdminMemberSubscriptionRes;
};

export type AdminMemberStatusReq = {
    id: string;
    status: AdminMemberStatus;
};

export type AdminMemberPeriodReq = {
    id: string;
    month: number;
};
