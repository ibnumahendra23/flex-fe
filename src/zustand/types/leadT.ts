import { AddressReq, AddressRes } from "./addressT";


export type LeadReq = {
    id?: string;
    ids?: string[];
    name: string;
    email: string;
    phone: string;
    address: AddressReq;
};

export type LeadRes = {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: AddressRes;
    status: LeadStatus;
    status_label: string;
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
        variant: "primary" | "secondary" | "warning" | "danger" | "success"
    }
> = {
    new_lead: { label: "Nieuw", variant: "primary" },
    appointment_scheduled: { label: "Afspraak gepland", variant: "secondary" },
    legal_case_ongoing: { label: "Juridische zaak aan de gang", variant: "warning" },
    satisfied_customer: { label: "Tevreden klant", variant: "success" },
    outstanding_payment: { label: "Openstaande betaling", variant: "danger" },
    running_direct_debt: { label: "Lopende automatische incasso", variant: "secondary" },
    warranty_appointment: { label: "Garantie afspraak", variant: "primary" }
};


export type LeadDetailWozRes = {
    id: string;
    woz_value: number;
    woz_year: number;
    created_at: string;
    updated_at: string;
}

export type LeadDetailNoteReq = {
    lead_id: string;
    content: string;
}

export type LeadDetailNoteRes = {
    id: string;
    lead_id: string;
    content: string;
    created_at: string;
    updated_at: string;
}

export type LeadDetailMediaReq = {
    category: LeadDetailMediaType;
    title: string;
    documents: File[];
}

export type LeadDetailMediaRes = {
    id: string;
    lead_id: string;
    category: LeadDetailMediaType;
    title: string;
    name: string;
    url: string;
    uri: string;
    path: string;
    created_at: string;
    updated_at: string;
}

export type LeadDetailMediaType = "photo" | "document" | "inspection";

export const leadDetailMediaCategoryMap: Record<
    LeadDetailMediaType,
    {
        label: string;
        value: LeadDetailMediaType;
    }
> = {
    photo: { label: "Foto", value: "photo" },
    document: { label: "Document", value: "document" },
    inspection: { label: "Inspectie", value: "inspection" },
};
