export const defaultEmail: EmailSendReq = {
    emails: "",
    subject: "",
    body: "",
};

export type EmailSendReq = {
    emails: string;
    subject: string;
    body: string;
};

export type EmailSendRes = {
    id: string;
    quote_id: string;
    emails: string[];
    subject: string;
    body: string;
};
export type EmailSendType = 'quotes' | 'invoices' | 'agreements' | 'appointments'
export type EmailSendKey = 'quote' | 'invoice' | 'agreement' | 'appointment';

export const emailSendTypeMap: Record<EmailSendType, {
    label: string;
    template: 'quotation' | 'invoice' | 'agreement' | 'appointment';
    value: EmailSendType;
    key: EmailSendKey;
    variant: "primary" | "secondary" | "warning" | "danger" | "success";
}
> = {
    quotes: { label: "Offertes", template: "quotation", value: "quotes", key: "quote", variant: "primary" },
    invoices: { label: "Facturen", template: "invoice", value: "invoices", key: "invoice", variant: "secondary" },
    agreements: { label: "Overeenkomsten", template: "agreement", value: "agreements", key: "agreement", variant: "warning" },
    appointments: { label: "Afspraakbevestigingen", template: "appointment", value: "appointments", key: "appointment", variant: "success" },
};

export type EmailDefaultData = {
    email: string;
    name: string;
    // company_name: string;
    reference: string;
    date: string;
}