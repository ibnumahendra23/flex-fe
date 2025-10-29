import { EmployeeRes } from "./employeeT";
import { PackageRes } from "./stripeT";

export type AdminMemberStatus = "active" | "inactive" | "suspended";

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
    month: number | null;
    created_at: string;
    package: PackageRes;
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

export const mapMemberStatus: Record<AdminMemberStatus, { value: AdminMemberStatus; label: string; variant: "success" | "warning" | "danger" }> = {
    active: {
        value: "active",
        label: "Actief",
        variant: "success"
    },
    inactive: {
        value: "inactive",
        label: "Inactief",
        variant: "warning"
    },
    suspended: {
        value: "suspended",
        label: "Geblokkeerd",
        variant: "danger"
    },
};