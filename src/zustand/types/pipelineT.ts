import { LeadRes } from "./leadT";

export const PIPELINE_CATEGORY_VALUES = [
    "new_lead",
    "callback_list",
    "follow_up_quote",
    "follow_up_invoice",
    "guaranteed_schedule",
] as const;

export type PipelineCategoryValue = typeof PIPELINE_CATEGORY_VALUES[number];

export type PipelineCategoryRes = {
    value: PipelineCategoryValue;
    label: string;
};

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
    moduleable: LeadRes;
}

export type PipelineCardReq = {
    color: string;
    title: string;
    description?: string;
    send_email_automatic: boolean;
    mail_template?: string;
    category: PipelineCategoryValue;
}

export type PipelineCardRes = {
    id: string;
    company_id: string;
    category: PipelineCategoryValue;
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
