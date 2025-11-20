import { AddressReq, AddressRes } from "./addressT";
import { AttachmentRes, AttachmentType } from "./attachmentT";
import { LeadRes } from "./leadT";
import { QuotationItemReq, QuotationItemRes, QuotationRes } from "./quotationT";

export type WorkAgreementReq = {
    leads: string | { value: string; label: string };
    quotes: string[];
    description: string;
    description_work: string;
    warranty: number;
    start_date: string;
    status: WorkAgreementStatus;
    general_term_conditions: string;
    items: QuotationItemReq[];
    address: AddressReq;
    subtotal: number;
    discount_amount: string;
    discount_type: WorkAgreementDiscountType;
    total_amount: number;
    payment: WorkAgreementPaymentReq;
    exclusions: WorkAgreementsExclusionsReq[];
    attachments: WorkAgreementAttachmentsRes[] | File[];
};

export type WorkAgreementRes = {
    id: string;
    leads: LeadRes[];
    agreement_number: string;
    quotes: QuotationRes[];
    description: string;
    description_work: string;
    warranty: number;
    start_date: string;
    status: WorkAgreementStatus;
    general_term_conditions: string;
    items: QuotationItemRes[];
    address: AddressRes;
    subtotal: number;
    discount_amount: string;
    discount_type: WorkAgreementDiscountType;
    total_amount: number;
    payment: WorkAgreementPaymentRes;
    exclusions: WorkAgreementsExclusionsRes[];
    attachments: WorkAgreementAttachmentsRes[];
    created_at: string;
    updated_at: string;
    customer_signature?: string | null;
    reject_reason?: string | null;
    revisions?: WorkAgreementRevisionRes[];
};

export type WorkAgreementTemplateReq = {
    warranty: number;
    terms_and_conditions: string;
    total_amount: number;
    payment: WorkAgreementPaymentReq;
    exclusions?: WorkAgreementsExclusionsReq[];
}

export type WorkAgreementTemplateRes = {
    id: string;
    warranty: number;
    terms_and_conditions: string;
    payment: WorkAgreementPaymentRes;
    exclusions: WorkAgreementsExclusionsRes[];
    created_at: string;
    updated_at: string;
}


export type WorkAgreementsExclusionsReq = {
    description: string;
};

export type WorkAgreementsExclusionsRes = {
    id: string;
    description: string;
    created_at: string;
    updated_at: string;
};

// export type WorkAgreementItemReq = {
//     id?: string;
//     quantity: number;
//     product_id?: string;
//     quote_id?: string;
//     unit?: string;
//     title: string;
//     description?: string;
//     unit_price: number;
//     vat_amount?: number;
//     total: number;
// };

export type WorkAgreementPaymentReq = {
    payment_method: WorkAgreementPaymentMethod;
    total_cash: number;
    terms?: WorkAgreementPaymentTermReq[];
    total_percentage: number;
};


export type WorkAgreementAttachmentsRes = AttachmentRes;

export type WorkAgreementPaymentRes = {
    payment_method: WorkAgreementPaymentMethod;
    total_cash: number;
    terms: WorkAgreementPaymentTermRes[];
};

export type WorkAgreementPaymentTermReq = {
    description: string;
    percentage: number;
    status: WorkAgreementDueType;
    total_price: number;
};

export type WorkAgreementPaymentTermRes = WorkAgreementPaymentTermReq & {
    id: string;
    created_at: string;
    updated_at: string;
};

export type WorkAgreementRevisionRes = {
    id: string;
    note: string;
    created_at?: string;
};

export type WorkAgreementStatus =
    | "concept"
    | "sent"
    | "revision"
    | "signed"
    | "refused"
    | "expired"
    | "completed"
    | "cancelled"
    | "created"
    | "accepted"
    | "rejected"
    | "revised";

export const WorkAgreementStatusMap: Record<
    WorkAgreementStatus,
    {
        label: string;
        value: WorkAgreementStatus;
        variant: "primary" | "secondary" | "warning" | "danger" | "success";
    }
> = {
    concept: { label: "Concept", value: "concept", variant: "secondary" },
    sent: { label: "Verzonden", value: "sent", variant: "primary" },
    revision: { label: "In revisie", value: "revision", variant: "warning" },
    signed: { label: "Ondertekend", value: "signed", variant: "success" },
    refused: { label: "Weigering", value: "refused", variant: "danger" },
    expired: { label: "Verlopen", value: "expired", variant: "danger" },
    completed: { label: "Voltooid", value: "completed", variant: "success" },
    cancelled: { label: "Geannuleerd", value: "cancelled", variant: "danger" },
    created: { label: "Aangemaakt door klant", value: "created", variant: "primary" },
    accepted: { label: "Geaccepteerd door klant", value: "accepted", variant: "success" },
    rejected: { label: "Afgewezen door klant", value: "rejected", variant: "danger" },
    revised: { label: "Herzien", value: "revised", variant: "warning" },
};


export type WorkAgreementPaymentMethod = "bank_transfer" | "cash" | "bank_cash";
export const WorkAgreementPaymentMethodMap: Record<
    WorkAgreementPaymentMethod,
    {
        label: string;
        value: WorkAgreementPaymentMethod;
    }
> = {
    bank_transfer: { label: "Bankoverschrijving", value: "bank_transfer" },
    cash: { label: "Contant", value: "cash" },
    bank_cash: { label: "Bank en contant", value: "bank_cash" },
};

export type WorkAgreementDueType =
    | "by_order"
    | "at_the_start"
    | "during_work"
    | "upon_delivery"

export const WorkAgreementDueTypeMap: Record<
    WorkAgreementDueType,
    {
        label: string;
        value: WorkAgreementDueType;
    }
> = {
    by_order: { label: "Bij opdracht", value: "by_order" },
    at_the_start: { label: "Bij aanvang", value: "at_the_start" },
    during_work: { label: "Tijdens werk", value: "during_work" },
    upon_delivery: { label: "Bij oplevering", value: "upon_delivery" },
};

export type WorkAgreementDiscountType = "percentage" | "fixed";

// Customer portal requests
export type WorkAgreementRevisionReq = {
    revision_note: string;
};

export type WorkAgreementAcceptReq = {
    customer_signature: File | null;
};

export type WorkAgreementRejectReq = {
    reject_reason: string;
};
