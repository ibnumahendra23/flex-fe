import { AddressReq, AddressRes } from "./addressT";
import { LeadRes } from "./leadT";
import { ProductRes } from "./productT";

export type QuotationReq = {
    id?: string;
    leads: string[] | { value: string; label: string }[];
    title: string;
    description: string;
    notes: string;
    planned_start_date: string;
    status: string;
    address: AddressReq;
    items: QuotationItemReq[];
    subtotal: number;
    discount_amount: number;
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
    discount_amount: number;
    discount_type: string;
    total_amount: number;
    vat_amount: number;
    attachments: QuotationAttachmentsRes[] | File[];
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
    vat_amount: number;
    total: number;
    product_id?: string;
    quote_id?: string;
    product?: ProductRes;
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
    }
> = {
    concept: { label: "Concept", variant: "secondary" },
    sent: { label: "Verzonden", variant: "primary" },
    viewed: { label: "Bekeken", variant: "primary" },
    accepted: { label: "Geaccepteerd", variant: "success" },
    rejected: { label: "Afgewezen", variant: "danger" },
    revised: { label: "Herzien", variant: "warning" },
    expired: { label: "Verlopen", variant: "danger" },
    converted: { label: "Geconverteerd", variant: "success" },
};


export type QuotationAttachmentsRes = {
    id: string;
    name: string;
    agreement_id: string;
    url: string;
    path: string;
    created_at: string;
    updated_at: string;
};

