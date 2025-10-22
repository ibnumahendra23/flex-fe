export type AdminFeatureRequestStatus = "idea" | "planned" | "in_development" | "beta" | "rollout" | "rejected";
export type AdminFeatureRequestPriority = "low" | "medium" | "high" | "urgent";

export type AdminFeatureRequestRes = {
    id: string;
    title: string;
    description: string;
    status: AdminFeatureRequestStatus;
    created_by?: string | null;
    is_like: boolean;
    is_dislike: boolean;
    likes: number;
    dislikes: number;
    comments: number;
    created_at: string;
    updated_at: string;
};

export type AdminFeatureRequestUpdateReq = {
    status?: AdminFeatureRequestStatus;
};

export type AdminFeatureRequestDeleteReq = {
    ids: string[];
};

export type AdminFeatureRequestCommentRes = {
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


export const mapFeatureRequestStatus: Record<AdminFeatureRequestStatus,
    {
        label: string; variant: "default" | "secondary" | "outline" | "destructive" | "success" | "warning",
        value: AdminFeatureRequestStatus
    }> = {
    idea: { label: "Idee", variant: "outline", value: "idea" },
    planned: { label: "Gepland", variant: "warning", value: "planned" },
    in_development: { label: "In ontwikkeling", variant: "secondary", value: "in_development" },
    beta: { label: "Bèta", variant: "default", value: "beta" },
    rollout: { label: "Uitrol", variant: "success", value: "rollout" },
    rejected: { label: "Afgewezen", variant: "destructive", value: "rejected" },
};

export const mapFeatureRequestPriority: Record<AdminFeatureRequestPriority, { label: string; variant: "default" | "secondary" | "outline" | "destructive" | "warning"; value: AdminFeatureRequestPriority }> = {
    low: { label: "Laag", variant: "outline", value: "low" },
    medium: { label: "Normaal", variant: "secondary", value: "medium" },
    high: { label: "Hoog", variant: "warning", value: "high" },
    urgent: { label: "Urgent", variant: "destructive", value: "urgent" },
};