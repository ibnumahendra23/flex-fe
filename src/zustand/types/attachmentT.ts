export type AttachmentReq = {
    attachments: File[];
    type: AttachmentType;
}

export type AttachmentRes = {
    company_id: string;
    agreement_id?: string;
    id: string;
    name: string;
    path: string;
    url: string;
    type: AttachmentType;
    size?: number;
    created_at: string;
    updated_at: string;
}

export type AttachmentType = "agreement" | "invoice" | "quotation"

export const AttachmentTypesMap: Record<AttachmentType, string> = {
    agreement: "Werkovereenkomsten",
    invoice: "Facturen",
    quotation: "Offertes"
}

export type PreviewFileType = { uri: string; fileType?: string };
