export type AdminFeatureRequestStatus = "pending" | "in_progress" | "completed" | "rejected" | string;
export type AdminFeatureRequestPriority = "low" | "medium" | "high" | "urgent" | string;

export type AdminFeatureRequestRes = {
    id: string;
    title: string;
    description: string;
    status: AdminFeatureRequestStatus;
    priority?: AdminFeatureRequestPriority;
    attachments?: string[];
    company_id?: string | null;
    created_at: string;
    updated_at: string;
};

export type AdminFeatureRequestUpdateReq = {
    status?: AdminFeatureRequestStatus;
    priority?: AdminFeatureRequestPriority;
    note?: string;
};

export type AdminFeatureRequestDeleteReq = {
    ids: string[];
};

export type AdminFeatureRequestCommentRes = {
    id: string;
    request_feature_id: string;
    message: string;
    created_at: string;
    updated_at: string;
    author?: {
        id: string;
        name?: string | null;
        role?: string | null;
    };
};
