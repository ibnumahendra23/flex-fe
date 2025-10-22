import { AdminFeatureRequestStatus } from "./adminFeatureRequestT";

export type FeatureRequestReq = {
    title: string;
    description: string;
};

export type FeatureRequestRes = {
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
