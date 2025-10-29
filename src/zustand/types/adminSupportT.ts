import { CompanyRes } from "./companyT";
import { LeadRes } from "./leadT";

export type AdminSupportTicketRes = {
    id: string;
    ticket_number: string;
    company_id?: string | null;
    lead_id?: string | null;
    subject: string;
    message: string;
    category: AdminSupportCategory;
    priority: AdminSupportPriority;
    company: CompanyRes;
    lead: LeadRes;
    user: {
        id: string;
        name: string;
    }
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
    tags?: string[] | { text: string }[];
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
    user: AdminSupportSender;
    is_me: boolean;
};

export type AdminSupportMessageReq = {
    message: string;
};

export type AdminSupportSender = {
    id: string;
    name: string;
    role: string;
    avatar: string;
};


export type AdminSupportStatus = "open" | "closed" | "in_treatment" | "waiting_customer" | "dissolved";
export type AdminSupportPriority = "low" | "middle" | "high";
export type AdminSupportCategory = "technical" | "billing" | "feature_request" | "account" | "general";


export const mapAdminSupportStatus: Record<AdminSupportStatus, { label: string; value: AdminSupportStatus, variant: "default" | "secondary" | "destructive" | "warning" | "success" }> = {
    open: { label: "Open", value: "open", variant: "default" },
    closed: { label: "Gesloten", value: "closed", variant: "secondary" },
    in_treatment: { label: "In behandeling", value: "in_treatment", variant: "warning" },
    waiting_customer: { label: "Wacht op klant", value: "waiting_customer", variant: "destructive" },
    dissolved: { label: "Opgelost", value: "dissolved", variant: "success" },
};

export const mapAdminSupportCategories: Record<AdminSupportCategory, { label: string; value: AdminSupportCategory, variant: "default" | "secondary" | "destructive" | "warning" | "success" }> = {
    technical: { label: "Technisch", value: "technical", variant: "default" },
    billing: { label: "Facturatie", value: "billing", variant: "default" },
    feature_request: { label: "Feature verzoek", value: "feature_request", variant: "default" },
    account: { label: "Account", value: "account", variant: "default" },
    general: { label: "Algemeen", value: "general", variant: "default" },
};

export const mapAdminSupportPriorities: Record<AdminSupportPriority, { label: string; value: AdminSupportPriority, variant: "default" | "secondary" | "destructive" | "warning" | "success" }> = {
    low: { label: "Laag", value: "low", variant: "default" },
    middle: { label: "Normaal", value: "middle", variant: "warning" },
    high: { label: "Hoog", value: "high", variant: "destructive" },
};

export const adminSupportStatusOptions = Object.entries(mapAdminSupportStatus).map(
    ([value, { label }]) => ({ value, label })
);

export const adminSupportCategoryOptions = Object.entries(mapAdminSupportCategories).map(
    ([value, { label }]) => ({ value, label })
);

export const adminSupportPriorityOptions = Object.entries(mapAdminSupportPriorities).map(
    ([value, { label }]) => ({ value, label })
);