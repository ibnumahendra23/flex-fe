import { AppointmentRes } from "./appointmentT";

export type AgreementOverviewRes = {
    total_agreement: {
        count: number;
        growth: number;
    };
    status: {
        signed: {
            count: number;
            growth: number;
        };
        concept: {
            count: number;
            growth: number;
        };
        expired: {
            count: number;
            growth: number;
        };
    };
};

export type OverviewSeriesPoint = {
    label: string;
    value: number;
};

export type TotalProfitOverviewRes = {
    total_turnover: {
        value: number;
        growth: number;
    };
    turnover_this_month: OverviewSeriesPoint[];
};

export type TotalQuoteOverviewRes = {
    quotation_value: {
        value: number;
        growth: number;
    };
    acceptance_ratio: {
        value: number;
        growth: number;
    };
    quotes_this_month: OverviewSeriesPoint[];
};


export type CustomerReviewOverviewRes = {
    average_rating: number | null;
    sources: ReviewSource[];
};

export type ReviewSource = {
    source: string;
    average_rating: number | null;
    total_review: number;
};

export type BestSellingServicesOverviewRes = {
    product_id: string;
    total_sold: number;
    previous_sold: number;
    growth: number;
    product_name?: string | null;
};

export type ConversionRateOverviewRes = {
    conversion_rate: {
        value: number;
        growth: number;
    };
    items?: FunnelConversion[];
    funnel?: FunnelConversion[];
}

export type FunnelConversion = {
    label: string;
    percentage: number;
    leads: number;
    growth: number;
}

export type ReviewsOverviewRes = {
    lead_id: string;
    source: string;
    reviews: ReviewDetail[];
};

export type ReviewDetail = {
    review_id: string;
    stars: number;
    review: string;
    reviewed_at: string;
};

export type UpcomingAppointmentOverviewRes = AppointmentRes[];
