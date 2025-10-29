
export type EmployeeReq = {
    name: string;
    email: string;
    phone: string;
    company_user_role_id: string;
    work_days: string[]
    start_time: string;
    day_rate: number;
    end_time: string;
    status?: EmployeeStatus;
};

export type EmployeeRes = {
    id: string;
    name: string;
    email: string;
    phone: string;
    company_user_role_id: string;
    work_days: string[];
    start_time: string;
    end_time: string;
    created_at: string;
    status: EmployeeStatus;
    updated_at: string;
    company_user_role: {
        id: string;
        name: string;
    }
}


export type EmployeeInvitationRes = {
    id: string;
    name: string;
    email: string;
    phone: string;
    company_user_role_id: string;
    work_days: string[];
    start_time: string;
    end_time: string;
    created_at: string;
    status: EmployeeInvitationStatus;
    updated_at: string;
    company_user_role: {
        id: string;
        name: string;
    }
}


export type EmployeeRate = {
    hourly_rate: number;
    daily_rate: number;
};

export type EmployeeRole = "sales" | "administrator" | "owner";

export enum EmployeeRoleEnum {
    Sales = "sales",
    Administrator = "administrator",
    Owner = "owner",
};

export const EmployeeRoleMap: Record<EmployeeRole, { label: string; value: EmployeeRole; variant: string }> = {
    sales: { label: "Sales", value: "sales", variant: "primary" },
    administrator: { label: "Administrator", value: "administrator", variant: "secondary" },
    owner: { label: "Owner", value: "owner", variant: "destructive" }
} as const;


export type EmployeeWorkingDays = {
    monday: boolean;
    tuesday: boolean;
    wednesday: boolean;
    thursday: boolean;
    friday: boolean;
    saturday: boolean;
    sunday: boolean;
};

export type EmployeeWorkingHours = {
    start: string;
    end: string;
};


export type EmployeeWorkdaysRes = {
    id: string;
    name: string;
}

export const EmployeeInvitationStatusMap = {
    invited: { label: "Invited", variant: "primary" },
    accepted: { label: "Accepted", variant: "success" },
    rejected: { label: "Rejected", variant: "light" },
    cancelled: { label: "Cancelled", variant: "destructive" },
    resent: { label: "Resent", variant: "warning" },
} as const;

export type EmployeeInvitationStatus = "invited" | "accepted" | "cancelled" | "rejected" | "resent";

export const EmployeeStatusMap = {
    active: { label: "Active", variant: "success" },
    inactive: { label: "Inactive", variant: "secondary" },
} as const;

export type EmployeeStatus = "active" | "inactive";