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

export const emailSendTypeMap: Record<EmailSendType, {
    label: string;
    template: 'quotation' | 'invoice' | 'agreement' | 'appointment';
    value: EmailSendType;
    variant: "primary" | "secondary" | "warning" | "danger" | "success";
}
> = {
    quotes: { label: "Offertes", template: "quotation", value: "quotes", variant: "primary" },
    invoices: { label: "Facturen", template: "invoice", value: "invoices", variant: "secondary" },
    agreements: { label: "Overeenkomsten", template: "agreement", value: "agreements", variant: "warning" },
    appointments: { label: "Afspraakbevestigingen", template: "appointment", value: "appointments", variant: "success" },
};

export type EmailDefaultData = {
    email: string;
    name: string;
    // company_name: string;
    reference: string;
    date: string;
}