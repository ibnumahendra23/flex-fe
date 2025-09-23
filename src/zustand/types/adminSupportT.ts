export type AdminSupportStatus = "open" | "in_progress" | "waiting_for_customer" | "waiting_for_staff" | "resolved" | "closed" | string;
export type AdminSupportPriority = "low" | "medium" | "high" | "urgent" | string;
export type AdminSupportCategory = "technical" | "billing" | "feature_request" | "account" | "general" | string;

export type AdminSupportTicketRes = {
    id: string;
    company_id?: string | null;
    lead_id?: string | null;
    subject: string;
    message: string;
    category: AdminSupportCategory;
    priority: AdminSupportPriority;
    status: AdminSupportStatus;
    tags?: string[];
    created_at: string;
    updated_at: string;
};

export type AdminSupportTicketReq = {
    lead_id?: string | null;
    subject: string;
    message: string;
    category: AdminSupportCategory;
    priority: AdminSupportPriority;
    tags?: string[];
};

export type AdminSupportTicketUpdateReq = Partial<AdminSupportTicketReq> & {
    status?: AdminSupportStatus;
};

export type AdminSupportMessageRes = {
    id: string;
    support_id: string;
    message: string;
    created_at: string;
    updated_at: string;
    author?: {
        id: string;
        name?: string | null;
        role?: string | null;
        avatar?: string | null;
    };
};

export type AdminSupportMessageReq = {
    message: string;
};
