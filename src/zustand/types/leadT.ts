import { AddressReq, AddressRes } from "./addressT";
import { CompanyRes } from "./companyT";
import { InvoiceStatus } from "./invoiceT";
import type { InvoiceRes } from "./invoiceT";
import { QuotationStatus } from "./quotationT";
import { WorkAgreementStatus } from "./workAgreementT";


export type LeadReq = {
    id?: string;
    ids?: string[];
    name: string;
    email: string;
    phone: string;
    address: AddressReq;
    source: string;
};

export type LeadRes = {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: AddressRes;
    status: LeadStatus;
    status_label: string;
    source: string;
    company: CompanyRes;
    created_at: string;
    updated_at: string;
}

export type LeadStatus =
    | "new_lead"
    | "appointment_scheduled"
    | "legal_case_ongoing"
    | "satisfied_customer"
    | "outstanding_payment"
    | "running_direct_debt"
    | "warranty_appointment";

export const leadStatusMap: Record<
    LeadStatus,
    {
        label: string;
        value: LeadStatus;
        variant: "primary" | "secondary" | "warning" | "danger" | "success"
    }
> = {
    new_lead: { label: "Nieuw", value: "new_lead", variant: "primary" },
    appointment_scheduled: { label: "Afspraak gepland", value: "appointment_scheduled", variant: "secondary" },
    legal_case_ongoing: { label: "Juridische zaak aan de gang", value: "legal_case_ongoing", variant: "warning" },
    satisfied_customer: { label: "Tevreden klant", value: "satisfied_customer", variant: "success" },
    outstanding_payment: { label: "Openstaande betaling", value: "outstanding_payment", variant: "danger" },
    running_direct_debt: { label: "Lopende automatische incasso", value: "running_direct_debt", variant: "secondary" },
    warranty_appointment: { label: "Garantie afspraak", value: "warranty_appointment", variant: "primary" }
};


export type LeadWozRes = {
    id: string;
    woz_value: number;
    woz_year: number;
    created_at: string;
    updated_at: string;
}

export type LeadNoteReq = {
    notes: string;
}

export type LeadNoteRes = {
    id: string;
    lead_id: string;
    notes: string;
    created_at: string;
    updated_at: string;
}

export type LeadMediaReq = {
    category: LeadMediaType;
    title: string;
    documents: File[];
}

export type LeadMediaRes = {
    id: string;
    lead_id: string;
    category: LeadMediaType;
    title: string;
    name: string;
    url: string;
    uri: string;
    path: string;
    created_at: string;
    updated_at: string;
}

export type LeadMediaType = "all" | "photo" | "document" | "inspection";

export const LeadMediaCategoryMap: Record<
    LeadMediaType,
    {
        label: string;
        value: LeadMediaType;
    }
> = {
    all: { label: "Alle Media", value: "all" },
    photo: { label: "Foto", value: "photo" },
    document: { label: "Document", value: "document" },
    inspection: { label: "Inspectie", value: "inspection" },
};


export type LeadSummaryRes = {
    total_value: number;
    paid: number;
    last_quote: QuotationStatus | null;
    last_invoice: InvoiceStatus | null;
}

export type LeadActivityRes = {
    id: string;
    lead_id: string;
    type: LeadActivityType;
    activities: {
        status: QuotationStatus | InvoiceStatus | WorkAgreementStatus;
        id: string;
        invoice_number: string | null;
        quote_number: string | null;
        agreement_number: string | null;
        total_amount: number | null;
    }
    created_at: string;
    updated_at: string;
}

export type LeadActivityType = 'quote' | 'agreement' | 'invoice';

export type LeadReviewRes = {
    id: string;
    stars: number | null;
    review: string | null;
    reviewed_at: string | null;
    created_at: string;
    updated_at: string;
    invoice?: InvoiceRes | null;
};

export type LeadTabEnum = "overview" | "quotations" | "invoices" | "workAgreements" | "appointments" | "projects" | "notes" | "reviews";

export const leadTabMap: Record<LeadTabEnum, {
    label: string;
    value: LeadTabEnum;
}> = {
    overview: { label: "Overzicht", value: "overview" },
    quotations: { label: "Offertes", value: "quotations" },
    invoices: { label: "Facturen", value: "invoices" },
    workAgreements: { label: "Werkovereenkomsten", value: "workAgreements" },
    appointments: { label: "Afspraken", value: "appointments" },
    projects: { label: "Projecten", value: "projects" },
    notes: { label: "Notities", value: "notes" },
    reviews: { label: "Reviews", value: "reviews" }
};
