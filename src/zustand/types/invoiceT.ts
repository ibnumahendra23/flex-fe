import { AddressReq, AddressRes } from "./addressT";
import { AttachmentRes, AttachmentType } from "./attachmentT";
import { LeadRes } from "./leadT";
import { QuotationItemReq, QuotationItemRes } from "./quotationT";

export type InvoiceReq = {
    id?: string;
    leads: string | { value: string; label: string };
    description: string;
    notes: string;
    expiration_date: string;
    payment_date: string;
    status: InvoiceStatus;
    address: AddressReq;
    items: QuotationItemReq[];
    subtotal: number;
    discount_amount: string;
    discount_type: string;
    total_amount: number;
    attachments: InvoiceAttachmentsRes[] | File[];
};

export type InvoiceRes = {
    id: string;
    invoice_number: string;
    leads: LeadRes[];
    description: string;
    notes: string;
    expiration_date: string;
    payment_date: string;
    status: InvoiceStatus;
    address: AddressRes;
    items: QuotationItemRes[];
    subtotal: number;
    discount_amount: string;
    discount_type: string;
    total_amount: number;
    attachments: InvoiceAttachmentsRes[];
    created_at: string;
    updated_at: string;
    payment_url?: string;
};

export type InvoiceRevisionReq = {
    revision_note: string;
};

export type InvoiceStatus =
    | "concept"
    | "sent"
    | "paid"
    | "expired"
    | "cancelled"
    | "with_bailiff"
    | "lawsuit"
    | "credit";

export const invoiceStatusMap: Record<
    InvoiceStatus,
    {
        label: string;
        value: InvoiceStatus;
        variant: "primary" |
        "default" |
        "success" |
        "destructive" |
        "secondary" |
        "warning"
    }
> = {
    concept: {
        label: "Concept",
        variant: "secondary",
        value: "concept"
    },
    sent: {
        label: "Verzonden",
        variant: "primary",
        value: "sent"
    },
    paid: {
        label: "Betaald",
        variant: "success",
        value: "paid"
    },
    expired: {
        label: "Verlopen",
        variant: "destructive",
        value: "expired"
    },
    cancelled: {
        label: "Geannuleerd",
        variant: "primary",
        value: "cancelled"
    },
    with_bailiff: {
        label: "Bij deurwaarder",
        variant: "warning",
        value: "with_bailiff"
    },
    lawsuit: {
        label: "Rechtszaak",
        variant: "destructive",
        value: "lawsuit"
    },
    credit: {
        label: "Credit",
        variant: "destructive",
        value: "credit"
    }
};


export type InvoiceCreditType = "full" | "partial";

export type InvoiceSendReq = {
    id: string;
    email: string;
    subject: string;
    message: string;
    cc?: string;
}
export type InvoiceSendRes = {
    id: string;
    invoice_number: string;
    leads: LeadRes[];
    description: string;
    notes: string;
    expiration_date: string;
    status: InvoiceStatus;
    address: AddressRes;
    items: QuotationItemRes[];
    subtotal: number;
    discount_amount: number;
    discount_type: string;
    total_amount: number;
    created_at: string;
    updated_at: string;
}

export type InvoiceCreditReq = {
    id: string;
    type: InvoiceCreditType;
}
export type InvoiceCreditRes = {
    id: string;
    invoice_number: string;
    leads: LeadRes[];
    description: string;
    notes: string;
    expiration_date: string;
    status: InvoiceStatus;
    address: AddressRes;
    items: QuotationItemRes[];
    subtotal: number;
    discount_amount: number;
    discount_type: string;
    total_amount: number;
    created_at: string;
    updated_at: string;
}


export type InvoiceSummaryRes = {
    total_amount: 0;
    total_paid: 0;
    total_open: 0;
}

export type InvoiceAttachmentsRes = AttachmentRes;
