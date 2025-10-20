export type FeatureRequestReq = {
    title: string;
    description: string;
};

export type FeatureRequestStatusLiteral = "idea" | "planned" | "in_progress" | "in-progress" | "beta" | "rolled_out" | "done";
export type FeatureRequestStatus = FeatureRequestStatusLiteral | string;

export type FeatureRequestRes = {
    id: string;
    title: string;
    description: string;
    status: FeatureRequestStatus;
    created_by?: string | null;
    is_like: boolean;
    is_dislike: boolean;
    likes: number;
    dislikes: number;
    comments: number;
    created_at: string;
    updated_at: string;
};

export type FeatureRequestCommentReq = {
    comment: string;
};

export type FeatureRequestCommentRes = {
    id: string;
    request_feature_id: string;
    comment: string;
    user: {
        id: string;
        name: string;
        email: string;
    }
    created_at: string;
    updated_at: string;
};

export type FeatureRequestReactionReq = {
    reaction: FeatureRequestReactionType;
};

export type FeatureRequestReactionType = "like" | "dislike" | null;

export const featureRequestStatusOptions: Array<{ value: FeatureRequestStatusLiteral; label: string }> = [
    { value: "idea", label: "Idee" },
    { value: "planned", label: "Gepland" },
    { value: "in_progress", label: "In ontwikkeling" },
    { value: "beta", label: "Beta" },
    { value: "rolled_out", label: "Uitgerold" },
    { value: "done", label: "Afgerond" },
];

export const mapFeatureRequestStatus: Record<FeatureRequestStatusLiteral, { label: string; variant: "default" | "outline" | "secondary" | "destructive" | "success" }> = {
    idea: { label: "Idee", variant: "outline" },
    planned: { label: "Gepland", variant: "secondary" },
    "in_progress": { label: "In ontwikkeling", variant: "default" },
    "in-progress": { label: "In ontwikkeling", variant: "default" },
    beta: { label: "Beta", variant: "secondary" },
    rolled_out: { label: "Uitgerold", variant: "success" },
    done: { label: "Afgerond", variant: "success" },
};
