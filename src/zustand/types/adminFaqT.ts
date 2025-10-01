export type AdminFaqStatus = "published" | "concept";
export type AdminFaqType = "text" | "video" | "image";

export type AdminFaqCategoryRes = {
    id: string;
    name: string;
    description?: string | null;
    created_at: string;
    updated_at: string;
};

export type AdminFaqCategoryReq = {
    name: string;
};

export type AdminFaqRes = {
    id: string;
    question: string;
    answer: string;
    status: AdminFaqStatus;
    type: AdminFaqType;
    attachment_url?: string | null;
    category?: AdminFaqCategoryRes;
    created_at: string;
    updated_at: string;
};

export type AdminFaqReq = {
    category_id: string | { value: string; label: string; };
    question: string;
    answer: string;
    status: AdminFaqStatus;
    type: AdminFaqType;
    attachment?: File | null;
};

export type AdminFaqDeleteReq = {
    ids: string[];
    force?: boolean;
};

export const mapFaqType: Record<AdminFaqType, { value: AdminFaqType; label: string; variant: "secondary" | "light" | "default" }> = {
    text: {
        value: "text",
        label: "Tekst",
        variant: "secondary"
    },
    image: {
        value: "image",
        label: "Afbeelding",
        variant: "light"
    },
    video: {
        value: "video",
        label: "Video",
        variant: "default"
    },
};

export const mapFaqStatus: Record<AdminFaqStatus, { value: AdminFaqStatus; label: string; variant: "primary" | "secondary" | "warning" | "danger" | "success" }> = {
    published: {
        value: "published",
        label: "Gepubliceerd",
        variant: "success"
    },
    concept: {
        value: "concept",
        label: "Concept",
        variant: "secondary"
    }

};