export type EmployeeAdministratorOverviewQuoteRes = {
    quotation_value: {
        value: number;
        growth: number;
    };
    acceptance_ratio: {
        value: number;
        growth: number;
    };
    quotes_this_month: monthItemRes[];
}

export type monthItemRes = {
    label: number;
    value: number;
}

export type EmployeeAdministratorOverviewProfitRes = {
    total_turnover: {
        value: number;
        growth: number;
    };
    turnover_this_month: monthItemRes[];
}


export type EmployeeAdministratorOverviewConversionRateRes = {
    conversion_rate: {
        value: number;
        growth: number;
    };
    items: ItemConversionRateRes[];
}

export type ItemConversionRateRes = {
    label: string;
    percentage: number;
    growth: number;
    leads: number;
}