import { AddressReq, AddressRes } from "./addressT";
import { AppointmentTeamRes } from "./appointmentT";
import { ExpenseStatus, ExpenseType } from "./expenseT";
import { InvoiceStatus } from "./invoiceT";
import { LeadRes } from "./leadT";
import { QuotationStatus } from "./quotationT";
import { WorkAgreementStatus } from "./workAgreementT";

export interface ProjectReq {
    name: string;
    description: string;
    status: ProjectStatus;
    start_date: string;
    end_date: string;
    budget: number;
    // profit: number;
    address: AddressReq;
    leads: string[] | { value: string; label: string }[];
    quotes: string[] | { value: string; label: string }[];
    agreements: string[] | { value: string; label: string }[];
    invoices: string[] | { value: string; label: string }[];
    staffs: string[] | { value: string; label: string }[];
    materials: ProjectMaterialReq[];
    transports: ProjectTransportReq[];
    photos: ProjectPhotoReq[];
}

export interface ProjectRes {
    id: string;
    name: string;
    description: string;
    status: ProjectStatus;
    start_date: string;
    end_date: string;
    budget: number;
    profit: number;
    address: AddressReq;
    leads: { value: string; label: string }[];
    quotes: { value: string; label: string }[];
    agreements: { value: string; label: string }[];
    invoices: { value: string; label: string }[];
    staffs: ProjectStaffRes[];
    materials: ProjectMaterialRes[];
    transports: ProjectTransportRes[];
    photos: ProjectPhotoRes[];
    created_at: string;
    updated_at: string;
}

export interface ProjectStaffReq {
    user_id: string;
    role: string;
    day_rate: number;
    number_of_day: number;
}

export interface ProjectStaffRes {
    id: string;
    user_id: string;
    role: string;
    day_rate: number;
    number_of_day: number;
    user: { id: string; name: string; email: string };
}

export interface ProjectMaterialReq {
    description: string;
    amount: number;
}

export interface ProjectMaterialRes {
    id: string;
    description: string;
    amount: number;
}

export interface ProjectTransportReq {
    description: string;
    amount: number;
}

export interface ProjectTransportRes {
    id: string;
    description: string;
    amount: number;
    transport: { id: string; name: string; type: string };
    transport_type: string;
    transport_amount: number;
    transport_unit: string;
}


export type ProjectStatus =
    | "active"
    | "inactive"
    | "completed"
    | "onhold"
    | "cancelled";

export const projectStatusMap: Record<ProjectStatus, { label: string; variant: "primary" | "secondary" | "warning" | "danger" | "success" }> = {
    active: { label: "Actief", variant: "success" },
    inactive: { label: "Inactief", variant: "secondary" },
    completed: { label: "Voltooid", variant: "success" },
    onhold: { label: "In de wacht", variant: "warning" },
    cancelled: { label: "Geannuleerd", variant: "danger" },
};

export type ProjectPhotoReq = {
    name: string;
    description: string;
    file: File;
    url: string;
};

export type ProjectPhotoRes = {
    id: string;
    project_id: string;
    name: string;
    url: string;
    path: string;
    created_at: string;
    updated_at: string;
};


export type ProjectOverviewRes = {
    id: string;
    company_id: string;
    name: string;
    description: string;
    status: ProjectStatus;
    start_date: string | null;
    end_date?: string | null;
    budget: number;
    profit: number;
    total_document_quote: number;
    total_document_agreement: number;
    total_document_invoice: number;
    created_at: string;
    updated_at: string;
    address: AddressRes | null;
    project_leads?: LeadRes[];
}

export type ProjectSummaryRes = {
    budget: number;
    revenue?: number;
    income?: number;
    costs: number;
    profit: number;
}

export interface ProjectListSummaryRes {
    total_projects?: number;
    active_projects?: number;
    completed_projects?: number;
    onhold_projects?: number;
    cancelled_projects?: number;
    total_budget?: number;
    total_profit?: number;
}

export type ProjectTaskReq = {
    assign_to: string | { value: string; label: string };
    description: string;
    start_date: string;
    end_date: string;
    status: ProjectTaskStatus;
};

export type ProjectTaskRes = {
    id: string;
    assign_to: {
        created_at: string;
        deleted_at: string | null;
        email: string;
        id: string;
        name: string;
        phone: string | null;
        updated_at: string;
    };
    created_by: {
        avatar_public_id: string | null;
        avatar_url: string | null;
        created_at: string;
        deleted_at: string | null;
        email: string;
        email_verification_code: string | null;
        email_verification_code_expires_at: string | null;
        email_verified_at: string;
        global_role_id: string;
        id: string;
        name: string;
        phone: string | null;
        updated_at: string;
    }
    lead: LeadRes;
    description: string;
    start_date: string;
    end_date: string;
    status: ProjectTaskStatus;
}


export type ProjectTaskStatus =
    | "open"
    | "in_progress"
    | "completed"
    | "onhold"
    | "cancelled";
export const projectTaskStatusMap: Record<ProjectTaskStatus, { label: string; variant: "primary" | "secondary" | "warning" | "danger" | "success" }> = {
    open: { label: "Open", variant: "primary" },
    in_progress: { label: "In uitvoering", variant: "warning" },
    completed: { label: "Voltooid", variant: "success" },
    onhold: { label: "In de wacht", variant: "secondary" },
    cancelled: { label: "Geannuleerd", variant: "danger" },
};


export type ProjectNoteReq = {
    notes: string;
    assign_to: string | { value: string; label: string };
};

export type ProjectNoteRes = {
    id: string;
    notes: string;
    assign_to: {
        created_at: string;
        deleted_at: string | null;
        email: string;
        id: string;
        name: string;
        phone: string | null;
        updated_at: string;
    }
    lead: LeadRes;
    created_at: string;
    created_by: {
        avatar_public_id: string | null;
        avatar_url: string | null;
        created_at: string;
        deleted_at: string | null;
        email: string;
        email_verification_code: string | null;
        email_verification_code_expires_at: string | null;
        email_verified_at: string;
        global_role_id: string;
        id: string;
        name: string;
        phone: string | null;
        updated_at: string;
    }
    updated_at: string;
};

export type ProjectEmployeeReq = {
    staffs: string[] | { value: string; label: string }[];
}

export type ProjectEmployeeRes = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string | null;
    day_rate: string;
    workdays: {
        id: string | number;
        company_user_id: string;
        work_day_id: string;
        created_at: string;
        updated_at: string;
    }[];
    created_at: string;
    updated_at: string;
};

export type ProjectDocumentReq = {
    type: ProjectAttachmentType;
    documents: File[] | string[];
};

export type ProjectDocumentRes = {
    id: string;
    project_id: string;
    type: ProjectAttachmentType;
    type_id: string | null;
    name: string;
    url: string;
    path: string;
    created_at: string;
    updated_at: string;
};

export type ProjectAttachmentType = "quote" | "invoice" | "agreement";


export type ProjectProfitRes = {
    revenue: number;
    costs: number;
    profit: number;
    financial_overview: {
        id: string;
        type: ProjectAttachmentType;
        type_id: string | null;
        name: string;
        url: string;
    }[]
    cost_specification: {
        id: string;
        type: ProjectAttachmentType;
        type_id: string | null;
        name: string;
        url: string;
    }[];
}

export type ProjectAppointmentReq = {
    appointments: string[] | { value: string; label: string }[];
};

export type ProjectAppointmentRes = AppointmentTeamRes;

export type ProjectCostReq = {
    costs: string[] | { value: string; label: string }[];
};

export type ProjectCostRes = {
    id: string;
    project_number: string;
    company_id: string;
    name: string;
    description: string | null;
    status: ExpenseStatus;
    start_date: string | null;
    end_date: string | null;
    budget: number | null;
    type: ExpenseType;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
};

export type ProjectLeadReq = {
    leads: string[] | { value: string; label: string }[];
}

export type ProjectLeadRes = {
    id: string;
    name: string;
    email: string;
    phone: string;
    created_at: string;
    updated_at: string;
};

export type ProjectSellType = "quote" | "invoice" | "agreement";

export type ProjectSellRes = {
    id: string;
    quotation_number?: string;
    quote_number?: string;
    planned_start_date?: string;
    invoice_number?: string;
    agreement_number?: string;
    amount?: number;
    start_date?: string;
    name: string;
    total_price: number;
    total_amount?: number;
    payment_date?: string;
    expiration_date?: string;
    status: QuotationStatus | WorkAgreementStatus | InvoiceStatus;
    created_at: string;
    updated_at: string;
};
