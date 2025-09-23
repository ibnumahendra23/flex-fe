export type AdminFaqStatus = "published" | "concept" | string;
export type AdminFaqType = "text" | "video" | "image" | string;

export type AdminFaqCategoryRes = {
    id: string;
    name: string;
    description?: string | null;
    created_at: string;
    updated_at: string;
};

export type AdminFaqCategoryReq = {
    name: string;
    description?: string;
};

export type AdminFaqRes = {
    id: string;
    category_id: string;
    category_name?: string;
    question: string;
    answer: string;
    status: AdminFaqStatus;
    type: AdminFaqType;
    attachment_url?: string | null;
    created_at: string;
    updated_at: string;
};

export type AdminFaqReq = {
    category_id: string;
    question: string;
    answer: string;
    status: AdminFaqStatus;
    type: AdminFaqType;
};

export type AdminFaqDeleteReq = {
    ids: string[];
};
