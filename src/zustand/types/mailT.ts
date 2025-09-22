
export type MailReq = {
    type: MailType;
    subject: string;
    content: string;
};


export type MailRes = {
    id: string;
    type: MailType;
    subject: string;
    content: string;
    created_at: string;
    updated_at: string;
}

export type MailType = "agreement" | "invoice" | "quotation" | "appointment" | "review";

export const MailTypeMap: Record<MailType, string> = {
    quotation: "Quotation",
    agreement: "Agreement",
    invoice: "Invoice",
    appointment: "Appointment",
    review: "Review",
};