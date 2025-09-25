export type AdminOverviewMemberRes = {
    name: string;
    total: number;
    value: number;
};

export type AdminOverviewProfitRes = {
    labels: string[];
    values: number[];
    filter: "weekly" | "monthly" | "quarterly" | "year" | string;
};
