import { AddressReq, AddressRes } from "./addressT";
import { AttachmentType } from "./attachmentT";
import { LeadRes } from "./leadT";
import { ProductRes } from "./productT";

export type QuotationReq = {
    id?: string;
    leads: string | { value: string; label: string };
    title: string;
    description: string;
    notes: string;
    planned_start_date: string;
    status: string;
    address: AddressReq;
    items: QuotationItemReq[];
    subtotal: number;
    discount_amount: string;
    discount_type: string;
    total_amount: number;
    attachments: QuotationAttachmentsRes[] | File[];
};

export type QuotationRes = {
    id: string;
    quote_number: string;
    leads: LeadRes[];
    title: string;
    description: string;
    notes: string;
    planned_start_date: string;
    status: QuotationStatus;
    address: AddressRes;
    items: QuotationItemRes[];
    subtotal: number;
    discount_amount: string;
    discount_type: string;
    total_amount: number;
    vat_amount: number;
    attachments: QuotationAttachmentsRes[];
    created_at: string;
    updated_at: string;
};

export type QuotationItemReq = {
    id?: string;
    quantity: number;
    unit: string;
    title: string;
    description: string;
    unit_price: string;
    vat_amount: string;
    total: number;
    product_id?: string;
    product_title?: string;
    quote_id?: string;
};


export type QuotationItemRes = {
    id: string;
    title: string;
    quantity: number;
    unit: string;
    description: string;
    unit_price: number;
    vat_amount: string;
    total: number;
    product_id?: string;
    quote_id?: string;
    product?: ProductRes;
    product_title?: string;
    created_at: string;
    updated_at: string;
};

export type QuotationStatus =
    | "sent"
    | "viewed"
    | "accepted"
    | "rejected"
    | "revised"
    | "expired"
    | "converted"
    | "concept";

export const quotationStatusMap: Record<
    QuotationStatus,
    {
        label: string;
        variant: "primary" | "secondary" | "warning" | "danger" | "success";
        value: QuotationStatus;
    }
> = {
    concept: { label: "Concept", variant: "secondary", value: "concept" },
    sent: { label: "Verzonden", variant: "primary", value: "sent" },
    viewed: { label: "Bekeken", variant: "primary", value: "viewed" },
    accepted: { label: "Geaccepteerd", variant: "success", value: "accepted" },
    rejected: { label: "Afgewezen", variant: "danger", value: "rejected" },
    revised: { label: "Herzien", variant: "warning", value: "revised" },
    expired: { label: "Verlopen", variant: "danger", value: "expired" },
    converted: { label: "Geconverteerd", variant: "success", value: "converted" },
};

export type QuotationAttachmentsReq = {
    attachments: File[];
    type: AttachmentType;
};

export type QuotationAttachmentsRes = {
    id: string;
    name: string;
    agreement_id: string;
    url: string;
    path: string;
    created_at: string;
    updated_at: string;
    company_id: string;
    type: AttachmentType;
};


/** ===== Types (local mirror of backend response to keep this file strongly-typed) ===== */
export interface QuoteLead {
    id: string;
    name: string;
    email: string;
    phone: string;
}
export interface QuoteAddress {
    id: string;
    quote_id: string;
    street: string;
    postal_code: string;
    house_number: string;
    house_number_addition?: string | null;
    city: string;
    province: string;
    created_at?: string;
    updated_at?: string;
}
export interface QuoteItem {
    id: string;
    quote_id: string;
    title: string;
    product_id?: string | null;
    product_title?: string | null;
    description?: string | null;
    quantity: number;
    unit: string; // "piece" etc.
    unit_price: string; // decimal as string
    vat_amount: string; // VAT rate in percent as string, e.g. "21.00"
    total: string; // line total (assumed excl. VAT)
    created_at?: string;
    updated_at?: string;
}
export interface QuoteAttachment {
    id: string;
    quote_id: string;
    name: string;
    url: string;
    path: string;
    created_at?: string;
    updated_at?: string;
}
export interface QuoteDetailRes {
    id: string;
    quote_number: string;
    company_id: string;
    description?: string | null;
    address?: QuoteAddress | null;
    planned_start_date?: string | null;
    status: string;
    notes?: string | null;
    subtotal?: string;     // may be provided by backend
    vat_amount?: string;   // total vat (but we'll recompute grouped)
    discount_amount?: string; // or number as string
    discount_type?: "percentage" | "fixed" | string;
    total_amount?: string;
    valid_until?: string | null;
    sent_at?: string | null;
    accepted_at?: string | null;
    rejected_at?: string | null;
    revised_at?: string | null;
    is_expired?: boolean;
    created_at?: string;
    updated_at?: string;
    leads: QuoteLead[];
    items: QuoteItem[];
    attachments: QuoteAttachment[];
}
