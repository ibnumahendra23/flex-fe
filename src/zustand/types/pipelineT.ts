import { LeadRes } from "./leadT";

export type PipelineReq = {
    lead_id: string;
    pipeline_card_id: string;
    warranty: string;
    order?: number;
}


export type PipelineRes = {
    id: string;
    company_id: string;
    pipeline_card_id: string;
    created_at: string;
    updated_at: string;
    lead: LeadRes;
    warranty?: string | null;
    order?: number;
}

export type PipelineCardReq = {
    color: string;
    title: string;
    description?: string;
    send_email_automatic: boolean;
    mail_template?: string;
}

export type PipelineCardRes = {
    id: string;
    company_id: string;
    color: string;
    title: string;
    description: string | null;
    send_email_automatic: boolean;
    mail_template: string | null;
    created_at: string;
    updated_at: string;
    order?: number;
}


export type PipelineNoteReq = {
    notes: string;
}

export type PipelineNoteRes = {
    id: string;
    notes: string;
    created_at: string;
    updated_at: string;
}
