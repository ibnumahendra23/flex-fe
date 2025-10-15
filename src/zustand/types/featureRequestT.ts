export type FeatureRequestReq = {
    title: string;
    description: string;
}

export type FeatureRequestRes = {
    id: string;
    title: string;
    description: string;
    status: string;
    created_by: string;
    likes: number;
    dislikes: number;
    comments: number;
    created_at: string;
    updated_at: string;
}

export type FeatureRequestCommentReq = {
    message: string;
}

export type FeatureRequestCommentRes = {
    id: string;
    request_feature_id: string;
    message: string;
    created_at: string;
    updated_at: string;
}

export type FeatureRequestReactionReq = {
    type: FeatureRequestReactionType;
}

export type FeatureRequestReactionType = "like" | "dislike" | null;