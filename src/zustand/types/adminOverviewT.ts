export type AdminOverviewMemberRes = {
    name: string;
    total: number;
    value: number;
};

export type AdminOverviewProfitRes = {
    label: number;
    total: string;
    filter: "weekly" | "monthly" | "quarterly" | "year" | string;
};
