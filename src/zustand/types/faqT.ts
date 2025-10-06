export type FaqRes = {
    id: string;
    question: string;
    answer: string;
    status: FaqStatus;
    type: FaqType;
    attachment_url?: string | null;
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
export type FaqStatus = "draft" | "published" | "archived";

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