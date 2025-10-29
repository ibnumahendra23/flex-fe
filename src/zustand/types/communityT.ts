export type CommunityGroupRes = {
    id: string;
    name: string;
    description?: string;
    icon?: string | null;
    color?: string | null;
    member_count?: number;
    post_count?: number;
    created_at: string;
    updated_at: string;
};

export type CommunityPostAuthorRes = {
    id: string;
    name: string;
    email?: string | null;
    avatar?: string | null;
};

export type CommunityPostMediaRes = {
    id: string;
    type: string;
    url: string;
    thumbnail_url?: string | null;
};

export type CommunityPostRes = {
    id: string;
    title: string;
    content: string;
    type: string;
    status?: string;
    group_id: string;
    group_name?: string;
    like_count?: number;
    dislike_count?: number;
    comment_count?: number;
    user_reaction?: "like" | "dislike" | null;
    author?: CommunityPostAuthorRes;
    media?: CommunityPostMediaRes[];
    created_at: string;
    updated_at: string;
};

export type CommunityPostReq = {
    title: string;
    content: string;
    type: string;
    group_id: string;
    status?: string;
};
