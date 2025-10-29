export type FaqRes = {
    id: string;
    question: string;
    answer: string;
    status: FaqStatus;
    type: FaqType;
    url: string | null;
    category?: FaqCategory;
    created_at: string;
    updated_at: string;
};

export type FaqCategory = {
    id: string;
    name: string;
    description?: string | null;
    created_at: string;
    updated_at: string;
};

export type FaqType = "text" | "video" | "image";
export type FaqStatus = "published" | "concept";

export const mapFaqType: Record<FaqType, { value: FaqType; label: string; variant: "secondary" | "light" | "default" }> = {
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

export const mapFaqStatus: Record<FaqStatus, { value: FaqStatus; label: string; variant: "primary" | "secondary" | "warning" | "danger" | "success" }> = {
    published: {
        value: "published",
        label: "Gepubliceerd",
        variant: "success"
    },
    concept: {
        value: "concept",
        label: "Concept",
        variant: "secondary"
    },
};