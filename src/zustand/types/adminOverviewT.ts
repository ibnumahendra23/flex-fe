export type AdminOverviewMemberRes = {
    total_members: number;
    active_members?: number;
    new_today?: number;
    new_this_month?: number;
};

export type AdminOverviewProfitRes = {
    labels: string[];
    values: number[];
    filter: "weekly" | "monthly" | "quarterly" | "year" | string;
};
